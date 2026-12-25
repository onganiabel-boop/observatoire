// Phase 4 : collecte automatique (flux RSS/Atom, repli Firecrawl pour les sites sans flux) + analyse par Claude.
// Principes : on ne lit que le titre et le chapô publiés dans le flux (pas d'aspiration des articles),
// chaque élément garde sa source, son URL, sa date de publication et sa date de collecte,
// et tout ce qui est produit part en file « À valider » : rien n'est publié sans validation humaine.
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { neon } from "@neondatabase/serverless";

export const MODELE = "claude-opus-5-5";
export const VERSION_PROMPT = "collecte-v3";
const MAX_ANALYSES = Number(process.env.COLLECTE_MAX_ANALYSES || 15); // plafond de coût par passage
const AGE_MAX_JOURS = 30;
const UA = "ObservatoireVeille/1.0 (+veille sectorielle)";

// Pré-filtre : l'article doit relever du secteur (télécoms, Internet, numérique, régulation).
// La mention du Congo ou de la CEMAC sert ensuite à le faire passer en tête. Claude tranche la pertinence.
const MOTS_ZONE = /\b(congo|brazzaville|pointe-noire|cemac|afrique centrale|central africa|gabon|cameroun|cameroon|tchad|chad|centrafrique|central african|guinée équatoriale|equatorial guinea|arpce|ceeac|eccas)\b/i;
const MOTS_SECTEUR = /t[ée]l[ée]com|r[ée]gulat|regulator|spectr|fibre|fiber|c[âa]bles? sous-marin|liaisons? sous-marin|submarine|subsea|backbone|\b[45]g\b|\blte\b|satellit|starlink|data ?cent|centre de donn|\bixp\b|point d'[ée]change|internet|haut d[ée]bit|broadband|mobile money|op[ée]rateur|\boperator|\bmtn\b|airtel|orange (money|congo|cameroun|rdc|afri)|cybers[ée]curit|cyber|interconnexion|interconnection|roaming|itin[ée]rance|licence|fr[ée]quence|frequenc|tower|pyl[ôo]ne|wholesale|connectivit|num[ée]rique|digital|post-quanti|souverainet[ée]|sovereign/i;
// L'IA n'est retenue que si l'article touche à un enjeu suivi (règles, risques, infrastructures, Afrique) :
// les annonces de produits sont trop nombreuses. « IA » et « AI » en majuscules, pour ne pas capter « j'ai ».
const MOTS_IA = /\b(IA|AI)\b|[Ii]ntelligence artificielle|[Aa]rtificial [Ii]ntelligence/;
const MOTS_ENJEU_IA = /r[ée]gul|r[èe]glement|\bloi\b|\blaw|legislat|\bact\b|gouvern|govern|policy|policies|politique|risque|\brisk|s[ée]curit|infrastruct|r[ée]seau|network|[ée]nerg|[ée]lectri|afri|minist|[ée]tats?\b/i;
export const estSectoriel = (t) => MOTS_SECTEUR.test(t) || (MOTS_IA.test(t) && MOTS_ENJEU_IA.test(t));

// Régulateurs et autorités de cybersécurité du Congo et de la CEMAC : tout ce qu'ils publient est examiné en
// priorité, même si le titre ne contient aucun mot-clé (exemple : « SIM box : l'ARPCE démantèle un réseau »).
const PAYS_ZONE = new Set(["Congo", "CEMAC", "Cameroun", "Gabon", "Tchad", "Centrafrique", "Guinée équatoriale"]);
const estAutoriteZone = (s) => PAYS_ZONE.has(s.pays) && /^(Régulateur|Autorité)/.test(s.type || "");

// ---------- Lecture des flux ----------
const decode = (s = "") =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const texte = (s = "") => decode(decode(s).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const balise = (bloc, nom) => {
  const m = bloc.match(new RegExp(`<${nom}(?:\\s[^>]*)?>([\\s\\S]*?)</${nom}>`, "i"));
  return m ? m[1] : "";
};

export function lireFlux(xml) {
  const items = [];
  const blocs = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocs) {
    const titre = texte(balise(b, "title"));
    let lien = texte(balise(b, "link"));
    if (!lien) {
      const m = b.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/i) || b.match(/<link[^>]*href=["']([^"']+)/i);
      lien = m ? decode(m[1]) : "";
    }
    const date = texte(balise(b, "pubDate") || balise(b, "dc:date") || balise(b, "published") || balise(b, "updated"));
    const resume = texte(balise(b, "description") || balise(b, "summary") || balise(b, "content:encoded") || balise(b, "content")).slice(0, 1500);
    if (titre && /^https?:\/\//.test(lien)) items.push({ titre, url: lien.trim(), date, resume });
  }
  return items;
}

async function telecharger(url) {
  const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8" }, signal: AbortSignal.timeout(12000), redirect: "follow" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return await r.text();
}

// Trouve un flux qui fonctionne : flux déjà connu, sinon autodécouverte sur la page d'accueil, sinon chemins usuels.
export async function trouverFlux(source) {
  const essais = [];
  if (source.rss_url) essais.push(source.rss_url);
  for (const u of source.rss_candidats || []) essais.push(u);
  try {
    const html = await telecharger(source.url);
    for (const m of html.matchAll(/<link[^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]*>/gi)) {
      const h = m[0].match(/href=["']([^"']+)/i);
      if (h) essais.push(new URL(decode(h[1]), source.url).href);
    }
  } catch { /* page d'accueil inaccessible : on tente les chemins usuels */ }
  const base = source.url.replace(/\/$/, "");
  essais.push(`${base}/feed/`, `${base}/rss`, `${base}/rss.xml`, `${base}/feed.xml`, `${base}/index.xml`);
  const vus = new Set();
  for (const u of essais) {
    if (vus.has(u)) continue;
    vus.add(u);
    try {
      const xml = await telecharger(u);
      const items = lireFlux(xml);
      if (items.length) return { url: u, items };
    } catch { /* essai suivant */ }
  }
  // Repli : sites sans flux RSS lisible, page d'accueil lue par Firecrawl (si la clé est configurée).
  return await extraireViaFirecrawl(source);
}

// ---------- Repli Firecrawl (sources sans flux RSS) ----------
// Firecrawl lit la page d'accueil et en extrait la liste des derniers articles (titre, lien, date, chapô).
// Mêmes principes que pour les flux : seuls le titre et le chapô visibles sur la page sont conservés.
const SCHEMA_ARTICLES = {
  type: "object",
  properties: {
    articles: {
      type: "array",
      items: {
        type: "object",
        properties: { titre: { type: "string" }, url: { type: "string" }, date: { type: "string" }, chapo: { type: "string" } },
        required: ["titre", "url"],
      },
    },
  },
  required: ["articles"],
};

export async function extraireViaFirecrawl(source) {
  const cle = process.env.FIRECRAWL_API_KEY;
  if (!cle) return null;
  try {
    const r = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        url: source.url,
        onlyMainContent: true,
        maxAge: 6 * 3600 * 1000,
        formats: [{ type: "json", schema: SCHEMA_ARTICLES, prompt: "Liste des articles d'actualité les plus récents affichés sur la page : titre exact, lien absolu vers l'article, date de publication au format AAAA-MM-JJ si elle est affichée, et chapô s'il est affiché. N'invente rien." }],
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    const items = (d?.data?.json?.articles || [])
      .map((a) => ({ titre: texte(a.titre || ""), url: (() => { try { return new URL(a.url, source.url).href; } catch { return ""; } })(), date: a.date || "", resume: texte(a.chapo || "").slice(0, 1500) }))
      .filter((a) => a.titre && /^https?:\/\//.test(a.url))
      .slice(0, 30);
    return items.length ? { url: `firecrawl:${source.url}`, items, via: "firecrawl" } : null;
  } catch (e) {
    console.error(`[collecte] Firecrawl ${source.id} : ${e.message}`);
    return null;
  }
}

const isoDate = (d) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);
};
export const empreinte = (url) => createHash("sha256").update(url.replace(/[?#].*$/, "").replace(/\/$/, "")).digest("hex").slice(0, 16);

// ---------- Analyse par Claude ----------
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["pertinent", "motif", "titre_fr", "domaine", "sous_theme", "pays", "acteurs", "priorite", "resume", "impact_congo", "faits", "interpretations", "hypotheses"],
  properties: {
    pertinent: { type: "boolean" },
    motif: { type: "string" },
    titre_fr: { type: "string" },
    domaine: { type: "string", enum: ["reglementaire", "technologique", "economique", "strategique"] },
    sous_theme: { type: "string" },
    pays: { type: "string" },
    acteurs: { type: "array", items: { type: "string" } },
    priorite: { type: "string", enum: ["CRITIQUE", "ÉLEVÉE", "MOYENNE", "FAIBLE"] },
    resume: { type: "string" },
    impact_congo: { type: "string" },
    faits: { type: "array", items: { type: "string" } },
    interpretations: { type: "array", items: { type: "string" } },
    hypotheses: { type: "array", items: { type: "string" } },
  },
};

const SYSTEME = `Tu assistes l'observatoire de veille stratégique de l'ARPCE (régulateur des communications électroniques du Congo-Brazzaville).
On te donne UNIQUEMENT le titre et le chapô d'un article tiré d'un flux RSS. Tu n'as pas accès à l'article complet.

Règles impératives :
- N'invente rien. Les « faits » ne contiennent que ce qui figure explicitement dans le titre ou le chapô fournis. Aucun chiffre, aucune date, aucun nom qui n'y figure pas.
- Les « interprétations » sont ton analyse pour le Congo et la zone CEMAC ; les « hypothèses » sont des pistes à vérifier. Rédige-les comme telles, au conditionnel si besoin.
- Si le chapô est trop court pour conclure, dis-le dans le résumé et reste prudent.
- « Congo » désigne la République du Congo (Brazzaville). La RD Congo (Kinshasa) est un pays voisin, hors CEMAC : ne les confonds jamais.
- pertinent = true seulement si l'information porte sur les communications électroniques ou le numérique : réseaux et services télécoms, Internet, infrastructures numériques (fibre, câbles, datacenters, IXP, satellites, tours), spectre, cybersécurité, protection des données, régulation du secteur, services financiers mobiles, intelligence artificielle (régulation, gouvernance, risques, besoins en réseaux, énergie et datacenters), économie et acteurs du secteur (opérateurs, FAI, fournisseurs de services numériques), au Congo, dans la CEMAC, ou tendance africaine ou internationale transposable (câbles sous-marins, datacenters, spectre, IA, cybersécurité, décisions d'un régulateur étranger).
- pertinent = false pour : politique générale, faits divers, médias et contenus audiovisuels (suspension d'une chaîne, presse), sport, culture, annonces de produits ou de versions de logiciels, levées de fonds de startups sans lien avec les réseaux ou la régulation, et actualité purement locale d'un pays éloigné sans enseignement transposable.
- Priorité : CRITIQUE = décision ou risque qui touche directement le Congo à court terme ; ÉLEVÉE = Congo/CEMAC concerné ou acteur présent au Congo ; MOYENNE = tendance africaine ou internationale utile au régulateur ; FAIBLE = signal faible.
- Tout en français, style sobre et administratif. Titre_fr : traduction fidèle ou reprise du titre.
- Ton analyse est une aide à la décision, non opposable, et sera validée par un analyste puis un juriste.`;

export async function analyser(client, { source, item }) {
  const req = {
    model: MODELE,
    max_tokens: 4000,
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEME,
    messages: [{
      role: "user",
      content: `Source : ${source.nom} (fiabilité ${source.fiabilite})\nDate de publication : ${item.date || "non indiquée"}\nURL : ${item.url}\n\nTitre : ${item.titre}\n\nChapô : ${item.resume || "(vide)"}`,
    }],
  };
  const r = await client.messages.create(req);
  if (r.stop_reason === "refusal") throw new Error("analyse refusée par le modèle");
  const bloc = r.content.find((b) => b.type === "text");
  if (!bloc) throw new Error("réponse vide");
  return JSON.parse(bloc.text);
}

// ---------- Passage complet ----------
export async function collecter({ declencheur = "cron" } = {}) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL absent");
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY absent");
  const sql = neon(url);
  const client = new Anthropic({ maxRetries: 2, timeout: 60_000 });
  const aujourdHui = new Date().toISOString().slice(0, 10);
  const limiteAge = Date.now() - AGE_MAX_JOURS * 86400_000;

  const sources = await sql`SELECT id, nom, url, type, pays, fiabilite, rss_url, rss_candidats FROM observatoire.sources WHERE collecte_active ORDER BY id`;
  const bilan = { declencheur, sources: {}, candidats: 0, analyses: 0, retenus: 0, ecartes: 0, erreurs: 0 };
  const file = [];

  // 1. Lecture des flux (en parallèle)
  await Promise.all(sources.map(async (s) => {
    const f = await trouverFlux(s);
    if (!f) {
      bilan.sources[s.id] = { statut: "flux introuvable" };
      await sql`UPDATE observatoire.sources SET derniere_collecte = now(), dernier_statut = ${process.env.FIRECRAWL_API_KEY ? "Flux introuvable, lecture Firecrawl sans résultat" : "Flux introuvable (Firecrawl non configuré)"} WHERE id = ${s.id}`;
      return;
    }
    if (!f.via && f.url !== s.rss_url) await sql`UPDATE observatoire.sources SET rss_url = ${f.url} WHERE id = ${s.id}`;
    const recents = f.items.filter((i) => { const t = Date.parse(i.date); return Number.isNaN(t) || t >= limiteAge; });
    const filtres = estAutoriteZone(s) ? recents : recents.filter((i) => estSectoriel(i.titre + " " + i.resume));
    const emp = filtres.map((i) => empreinte(i.url));
    const deja = emp.length ? await sql`SELECT empreinte FROM observatoire.collecte_vus WHERE empreinte = ANY(${emp})` : [];
    const dejaSet = new Set(deja.map((d) => d.empreinte));
    const nouveaux = filtres.filter((i, k) => !dejaSet.has(emp[k])).map((i) => ({ ...i, empreinte: empreinte(i.url), zone: estAutoriteZone(s) || MOTS_ZONE.test(i.titre + " " + i.resume) }));
    bilan.sources[s.id] = { flux: f.url, via: f.via || "rss", articles: f.items.length, filtres: filtres.length, nouveaux: nouveaux.length };
    await sql`UPDATE observatoire.sources SET derniere_collecte = now(),
      dernier_statut = ${`${f.items.length} article(s) lus${f.via ? " via Firecrawl" : ""}, ${nouveaux.length} nouveau(x) à examiner`} WHERE id = ${s.id}`;
    // Rang de l'article dans sa source, du plus récent au plus ancien
    nouveaux.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
    nouveaux.forEach((i, rang) => file.push({ source: s, item: i, rang }));
  }));

  // 2. Priorité aux articles qui citent la zone Congo/CEMAC, puis tour à tour entre les sources
  // (le dernier article de chacune, puis l'avant-dernier...) pour qu'un site prolifique n'épuise pas le plafond de coût
  file.sort((a, b) => (b.item.zone - a.item.zone) || (a.rang - b.rang) || ((Date.parse(b.item.date) || 0) - (Date.parse(a.item.date) || 0)));
  bilan.candidats = file.length;
  const lot = file.slice(0, MAX_ANALYSES);

  // 3. Analyse par Claude (4 en parallèle)
  for (let k = 0; k < lot.length; k += 4) {
    await Promise.all(lot.slice(k, k + 4).map(async ({ source, item }) => {
      try {
        const a = await analyser(client, { source, item });
        bilan.analyses++;
        await sql`INSERT INTO observatoire.collecte_vus (empreinte, url, source_id, titre, pertinent, motif)
          VALUES (${item.empreinte}, ${item.url}, ${source.id}, ${item.titre}, ${a.pertinent}, ${a.motif}) ON CONFLICT (empreinte) DO NOTHING`;
        if (!a.pertinent) { bilan.ecartes++; return; }
        const id = `auto-${source.id}-${item.empreinte.slice(0, 10)}`;
        const datePub = isoDate(item.date);
        await sql.transaction([
          sql`INSERT INTO observatoire.informations
            (id, titre, domaine, sous_theme, pays, acteurs, date_publication, date_publication_note, date_collecte,
             source_id, url, priorite, priorite_ia, verification, workflow, resume, impact_congo, empreinte)
            VALUES (${id}, ${a.titre_fr}, ${a.domaine}, ${a.sous_theme}, ${a.pays}, ${a.acteurs},
             ${datePub || aujourdHui}, ${datePub ? null : "Date de publication non fournie par le flux : date de collecte indiquée"},
             ${aujourdHui}, ${source.id}, ${item.url}, ${a.priorite}, ${a.priorite}, 'non_verifie', 'a_valider',
             ${a.resume}, ${a.impact_congo}, ${item.url})
            ON CONFLICT DO NOTHING`,
          sql`INSERT INTO observatoire.analyses (information_id, auteur, modele, version_prompt, faits, interpretations, hypotheses)
            SELECT ${id}, 'IA', ${MODELE}, ${VERSION_PROMPT}, ${JSON.stringify(a.faits)}, ${JSON.stringify(a.interpretations)}, ${JSON.stringify(a.hypotheses)}
            WHERE EXISTS (SELECT 1 FROM observatoire.informations WHERE id = ${id})
              AND NOT EXISTS (SELECT 1 FROM observatoire.analyses WHERE information_id = ${id})`,
        ]);
        bilan.retenus++;
      } catch (e) {
        bilan.erreurs++;
        console.error(`[collecte] ${source.id} ${item.url} : ${e.message}`);
      }
    }));
  }
  bilan.reportes = Math.max(0, file.length - lot.length);
  await sql`INSERT INTO observatoire.journal_audit (acteur, action, objet, details)
    VALUES ('systeme', 'collecte_automatique', 'sources', ${JSON.stringify(bilan)})`;
  return bilan;
}

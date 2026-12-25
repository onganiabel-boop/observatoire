// Migration idempotente du schéma « observatoire » + chargement initial.
// Exécutée à chaque build Vercel. Sans DATABASE_URL (build local), elle est ignorée.
import { neon } from "@neondatabase/serverless";
import { sources, informations, textes, indicateurs } from "../lib/data.js";
import { empreinte } from "../lib/collecte.js";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL absent : migration ignorée (build local).");
  process.exit(0);
}
const sql = neon(url);

const ddl = [
  `CREATE SCHEMA IF NOT EXISTS observatoire`,
  `CREATE TABLE IF NOT EXISTS observatoire.sources (
     id TEXT PRIMARY KEY, nom TEXT NOT NULL, url TEXT NOT NULL, type TEXT, pays TEXT,
     fiabilite CHAR(1) CHECK (fiabilite IN ('A','B','C','D')), actif BOOLEAN DEFAULT TRUE,
     created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS observatoire.informations (
     id TEXT PRIMARY KEY, titre TEXT NOT NULL,
     domaine TEXT NOT NULL CHECK (domaine IN ('reglementaire','technologique','economique','strategique')),
     sous_theme TEXT, pays TEXT, acteurs TEXT[] DEFAULT '{}',
     date_publication TEXT NOT NULL, date_publication_note TEXT, date_collecte DATE NOT NULL,
     source_id TEXT NOT NULL REFERENCES observatoire.sources(id), url TEXT NOT NULL,
     urls_complementaires TEXT[] DEFAULT '{}',
     priorite TEXT NOT NULL CHECK (priorite IN ('CRITIQUE','ÉLEVÉE','MOYENNE','FAIBLE')),
     priorite_ia TEXT, verification TEXT NOT NULL, workflow TEXT NOT NULL DEFAULT 'a_valider',
     resume TEXT, impact_congo TEXT, reference_a_confirmer TEXT, empreinte TEXT UNIQUE,
     created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS observatoire.analyses (
     id BIGSERIAL PRIMARY KEY, information_id TEXT NOT NULL REFERENCES observatoire.informations(id),
     auteur TEXT NOT NULL, modele TEXT, version_prompt TEXT,
     faits JSONB DEFAULT '[]', interpretations JSONB DEFAULT '[]', hypotheses JSONB DEFAULT '[]',
     created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS observatoire.validations (
     id BIGSERIAL PRIMARY KEY, information_id TEXT NOT NULL REFERENCES observatoire.informations(id),
     niveau SMALLINT NOT NULL CHECK (niveau IN (1,2)),
     decision TEXT NOT NULL CHECK (decision IN ('valide','corrige','rejete')),
     priorite_retenue TEXT, commentaire TEXT, validateur TEXT NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS observatoire.textes (
     id TEXT PRIMARY KEY, reference TEXT NOT NULL, intitule TEXT, type TEXT, organisation TEXT,
     date_publication TEXT, statut TEXT, theme TEXT, url TEXT, verification TEXT,
     created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS observatoire.indicateurs (
     id BIGSERIAL PRIMARY KEY, libelle TEXT NOT NULL, valeur TEXT, periode TEXT,
     source_information_id TEXT REFERENCES observatoire.informations(id),
     created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS observatoire.journal_audit (
     id BIGSERIAL PRIMARY KEY, acteur TEXT NOT NULL, action TEXT NOT NULL, objet TEXT,
     details JSONB, created_at TIMESTAMPTZ DEFAULT now())`,
  // Journal inaltérable : interdit UPDATE et DELETE
  `CREATE OR REPLACE FUNCTION observatoire.audit_immuable() RETURNS trigger AS $$
     BEGIN RAISE EXCEPTION 'journal_audit est en ajout seul'; END; $$ LANGUAGE plpgsql`,
  `DROP TRIGGER IF EXISTS audit_immuable ON observatoire.journal_audit`,
  `CREATE TRIGGER audit_immuable BEFORE UPDATE OR DELETE ON observatoire.journal_audit
     FOR EACH ROW EXECUTE FUNCTION observatoire.audit_immuable()`,
  `CREATE INDEX IF NOT EXISTS informations_fts ON observatoire.informations
     USING GIN (to_tsvector('french', coalesce(titre,'') || ' ' || coalesce(resume,'')))`,
];

for (const q of ddl) await sql.query(q);
await sql.query(`ALTER TABLE observatoire.sources ADD COLUMN IF NOT EXISTS specialisation TEXT`);
await sql.query(`ALTER TABLE observatoire.sources ADD COLUMN IF NOT EXISTS collecte_active BOOLEAN DEFAULT FALSE`);
// Phase 4 : collecte automatique
for (const c of ["rss_url TEXT", "rss_candidats TEXT[] DEFAULT '{}'", "derniere_collecte TIMESTAMPTZ", "dernier_statut TEXT"])
  await sql.query(`ALTER TABLE observatoire.sources ADD COLUMN IF NOT EXISTS ${c}`);
await sql.query(`CREATE TABLE IF NOT EXISTS observatoire.collecte_vus (
  empreinte TEXT PRIMARY KEY, url TEXT NOT NULL, source_id TEXT REFERENCES observatoire.sources(id),
  titre TEXT, pertinent BOOLEAN, motif TEXT, vu_le TIMESTAMPTZ DEFAULT now())`);

// Registre des sources : synchronisé à chaque déploiement (ajout ou mise à jour, jamais de suppression)
for (const s of sources) {
  await sql`INSERT INTO observatoire.sources (id, nom, url, type, pays, fiabilite, specialisation, rss_candidats, collecte_active)
    VALUES (${s.id}, ${s.nom}, ${s.url}, ${s.type}, ${s.pays}, ${s.fiabilite}, ${s.specialisation ?? null}, ${s.rss_candidats ?? []}, TRUE)
    ON CONFLICT (id) DO UPDATE SET nom = EXCLUDED.nom, url = EXCLUDED.url, type = EXCLUDED.type,
      pays = EXCLUDED.pays, fiabilite = EXCLUDED.fiabilite, specialisation = EXCLUDED.specialisation,
      rss_candidats = EXCLUDED.rss_candidats`;
}
// Activation initiale de la collecte (une seule fois ; ensuite le choix par source est conservé)
const [{ act }] = await sql`SELECT count(*)::int AS act FROM observatoire.journal_audit WHERE action = 'activation_collecte'`;
if (act === 0) {
  await sql`UPDATE observatoire.sources SET collecte_active = TRUE`;
  await sql`INSERT INTO observatoire.journal_audit (acteur, action, objet, details)
    VALUES ('systeme', 'activation_collecte', 'sources', ${JSON.stringify({ phase: 4, sources: sources.length })})`;
  console.log("[migrate] Collecte automatique activée sur toutes les sources.");
}

const [{ n }] = await sql`SELECT count(*)::int AS n FROM observatoire.informations`;
if (n === 0) {
  console.log("[migrate] Base vide : chargement initial.");
  for (const s of sources) {
    await sql`INSERT INTO observatoire.sources (id, nom, url, type, pays, fiabilite)
      VALUES (${s.id}, ${s.nom}, ${s.url}, ${s.type}, ${s.pays}, ${s.fiabilite}) ON CONFLICT (id) DO NOTHING`;
  }
  for (const t of textes) {
    await sql`INSERT INTO observatoire.textes (id, reference, intitule, type, organisation, date_publication, statut, theme, url, verification)
      VALUES (${t.id}, ${t.reference}, ${t.intitule}, ${t.type}, ${t.organisation}, ${t.datePublication}, ${t.statut},
       ${t.theme}, ${t.url}, ${t.verification}) ON CONFLICT (id) DO NOTHING`;
  }
  await sql`INSERT INTO observatoire.journal_audit (acteur, action, objet, details)
    VALUES ('systeme', 'chargement_initial', 'base', ${JSON.stringify({ informations: informations.length, textes: textes.length })})`;
}

// Fiches saisies manuellement dans lib/data.js : ajoutées si absentes. Une fiche déjà en base n'est jamais
// modifiée, ce qui préserve les validations. L'URL est marquée « vue » pour que la collecte ne la reprenne pas.
const presentes = await sql`SELECT id, empreinte FROM observatoire.informations`;
const connues = new Set(presentes.flatMap((r) => [r.id, r.empreinte]));
for (const i of informations.filter((x) => !connues.has(x.id) && !connues.has(x.url))) {
  await sql.transaction([
    sql`INSERT INTO observatoire.informations
      (id, titre, domaine, sous_theme, pays, acteurs, date_publication, date_publication_note, date_collecte,
       source_id, url, urls_complementaires, priorite, priorite_ia, verification, workflow, resume, impact_congo,
       reference_a_confirmer, empreinte)
      VALUES (${i.id}, ${i.titre}, ${i.domaine}, ${i.sousTheme}, ${i.pays}, ${i.acteurs}, ${i.datePublication},
       ${i.datePublicationNote ?? null}, ${i.dateCollecte}, ${i.source}, ${i.url}, ${i.urlsComplementaires ?? []},
       ${i.priorite}, ${i.prioriteIA}, ${i.verification}, ${i.workflow}, ${i.resume}, ${i.impactCongo},
       ${i.referenceAConfirmer ?? null}, ${i.url})`,
    sql`INSERT INTO observatoire.analyses (information_id, auteur, modele, version_prompt, faits, interpretations, hypotheses)
      VALUES (${i.id}, 'IA', 'Claude (saisie manuelle)', 'v0',
       ${JSON.stringify(i.faits)}, ${JSON.stringify(i.interpretations)}, ${JSON.stringify(i.hypotheses)})`,
    sql`INSERT INTO observatoire.collecte_vus (empreinte, url, source_id, titre, pertinent, motif)
      VALUES (${empreinte(i.url)}, ${i.url}, ${i.source}, ${i.titre}, TRUE, 'Fiche saisie manuellement')
      ON CONFLICT (empreinte) DO NOTHING`,
    sql`INSERT INTO observatoire.journal_audit (acteur, action, objet, details)
      VALUES ('systeme', 'ajout_fiche_manuelle', ${i.id}, ${JSON.stringify({ source: i.source, url: i.url })})`,
  ]);
  console.log(`[migrate] Fiche ajoutée : ${i.id}`);
}

// Les indicateurs référencent les fiches : chargés après elles, sur base vide uniquement
if (n === 0) {
  for (const x of indicateurs) {
    await sql`INSERT INTO observatoire.indicateurs (libelle, valeur, periode, source_information_id)
      VALUES (${x.libelle}, ${x.valeur}, ${x.periode}, ${x.source})`;
  }
}
const [{ c }] = await sql`SELECT count(*)::int AS c FROM observatoire.informations`;
console.log(`[migrate] OK : ${c} information(s) en base.`);

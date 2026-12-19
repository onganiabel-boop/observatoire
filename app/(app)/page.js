import Link from "next/link";
import { DOMAINES, PRIORITES, formatDate } from "../../lib/data";
import { getInformations, getTextes, getSources } from "../../lib/repo";
import { Prio, Dom, COULEURS_DOMAINE, COULEURS_PRIORITE } from "../../components/Badges";
import Icone from "../../components/Icones";
import Compteur from "../../components/Compteur";

const TZ = "Africa/Brazzaville";
const jourISO = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: TZ });

function Donut({ parts, total }) {
  const r = 58, c = 2 * Math.PI * r;
  let cumul = 0;
  return (
    <div className="donut">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={r} fill="none" stroke="var(--line-2)" strokeWidth="16" />
        {parts.filter((x) => x.n > 0).map((x, k) => {
          const l = (x.n / Math.max(1, total)) * c;
          const el = <circle key={x.k} className="seg" cx="75" cy="75" r={r} fill="none" stroke={x.c} strokeWidth="16" strokeDasharray={`${Math.max(0, l - 2)} ${c}`} strokeDashoffset={-cumul} style={{ animationDelay: `${k * 0.12}s` }}><title>{`${x.label} : ${x.n}`}</title></circle>;
          cumul += l;
          return el;
        })}
      </svg>
      <div className="ctr"><b><Compteur n={total} /></b><span>informations</span></div>
    </div>
  );
}

export default async function Dashboard() {
  const [informations, textes, sources] = await Promise.all([getInformations(), getTextes(), getSources()]);
  const actives = informations.filter((i) => i.workflow !== "rejete");
  const sourceById = (id) => sources.find((s) => s.id === id) || { nom: id };
  const alertes = actives.filter((i) => ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite)).sort((a, b) => PRIORITES.indexOf(a.priorite) - PRIORITES.indexOf(b.priorite) || b.datePublication.localeCompare(a.datePublication));
  const aValider = informations.filter((i) => i.workflow === "a_valider").length;
  const validees = informations.filter((i) => i.workflow?.startsWith("valide")).length;
  const auto = sources.filter((s) => s.collecte_active).length;
  const parDomaine = Object.entries(DOMAINES).map(([k, label]) => ({ k, label, n: actives.filter((i) => i.domaine === k).length, c: COULEURS_DOMAINE[k] }));
  const parPrio = PRIORITES.map((p) => ({ p, n: actives.filter((i) => i.priorite === p).length }));
  const recents = [...actives].sort((a, b) => b.datePublication.localeCompare(a.datePublication)).slice(0, 6);
  const maintenant = new Date();
  const jours = Array.from({ length: 14 }, (_, k) => jourISO(maintenant.getTime() - (13 - k) * 86400000));
  const activite = jours.map((j) => ({ j, n: informations.filter((i) => i.dateCollecte === j).length }));
  const maxA = Math.max(1, ...activite.map((a) => a.n));
  const heure = Number(maintenant.toLocaleString("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }));
  const salut = heure < 12 ? "Bonjour" : heure < 18 ? "Bon après-midi" : "Bonsoir";
  const dateLongue = maintenant.toLocaleDateString("fr-FR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const kpis = [
    { l: "Informations suivies", n: actives.length, ico: "radar", c: "var(--brand)", cls: "", foot: `${validees} validée(s)` },
    { l: "Alertes critiques et élevées", n: alertes.length, ico: "cloche", c: "var(--high)", cls: "o", foot: "à examiner en priorité" },
    { l: "En attente de validation", n: aValider, ico: "valider", c: "var(--mid)", cls: "b", foot: "analyste ou juriste" },
    { l: "Sources suivies", n: sources.length, ico: "sources", c: "var(--green)", cls: "g", foot: `${auto} en collecte automatique` },
  ];
  return (
    <>
      <section className="hero">
        <div className="hero-row">
          <div>
            <div className="eyebrow"><Icone nom="globe" taille={14} /> Veille stratégique · secteur des communications électroniques</div>
            <h1>{salut}, bienvenue sur l'observatoire</h1>
            <p>Nous sommes le {dateLongue}. {aValider > 0 ? `${aValider} information(s) attendent votre validation` : "La file de validation est à jour"}{alertes.length ? ` et ${alertes.length} alerte(s) demandent une attention particulière.` : "."}</p>
            <div className="dots" aria-hidden="true"><span /><span /><span /></div>
          </div>
          <div className="hero-actions">
            <Link href="/validation" className="btn white"><Icone nom="valider" taille={16} />Traiter la file{aValider ? ` (${aValider})` : ""}</Link>
            <Link href="/rapports" className="btn glass"><Icone nom="rapport" taille={16} />Générer un bulletin</Link>
          </div>
        </div>
      </section>

      <div className="grid kpis stagger">
        {kpis.map((k) => (
          <div key={k.l} className="card kpi lift" style={{ "--kc": k.c }}>
            <div className="top-k"><span className="label">{k.l}</span><span className={"chip-ico " + k.cls}><Icone nom={k.ico} taille={16} /></span></div>
            <div className="val"><Compteur n={k.n} /></div>
            <div className="foot">{k.foot}</div>
          </div>
        ))}
      </div>

      <div className="grid dash-a" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="card-h">
            <div className="card-t"><span className="chip-ico o"><Icone nom="eclair" taille={16} /></span><h2>Alertes prioritaires</h2></div>
            <Link href="/alertes" className="more">Toutes les alertes <Icone nom="fleche" taille={14} /></Link>
          </div>
          {alertes.length === 0 ? <div className="empty"><Icone nom="bouclier" taille={28} />Aucune alerte critique ou élevée.</div> : alertes.slice(0, 5).map((i) => (
            <Link key={i.id} href={`/veille/${i.id}`} className="alert-i">
              <span className={"bul " + i.priorite}><Icone nom="cloche" taille={16} /></span>
              <div style={{ minWidth: 0 }}>
                <div className="row" style={{ gap: 6, marginBottom: 4 }}><Prio p={i.priorite} /><Dom d={i.domaine} /></div>
                <div className="t">{i.titre}</div>
                <div className="m">{formatDate(i.datePublication)} · {sourceById(i.source).nom}</div>
              </div>
            </Link>
          ))}
        </div>
        <div className="card">
          <div className="card-h"><div className="card-t"><span className="chip-ico"><Icone nom="tableau" taille={16} /></span><h2>Répartition par domaine</h2></div></div>
          <div className="donut-wrap">
            <Donut parts={parDomaine} total={actives.length} />
            <div className="legend">
              {parDomaine.map((x) => (
                <div className="li" key={x.k}><span className="sw" style={{ background: x.c }} />{x.label}<span className="pc">{actives.length ? Math.round((x.n / actives.length) * 100) : 0} %</span><b>{x.n}</b></div>
              ))}
            </div>
          </div>
          <div className="small muted" style={{ marginTop: 18, fontWeight: 600 }}>Niveaux de priorité</div>
          <div className="stack">
            {parPrio.filter((x) => x.n).map((x, k) => <span key={x.p} title={`${x.p} : ${x.n}`} style={{ width: `${(x.n / Math.max(1, actives.length)) * 100}%`, background: COULEURS_PRIORITE[x.p], animationDelay: `${k * 0.1}s` }} />)}
          </div>
          <div className="row small" style={{ gap: 14 }}>
            {parPrio.map((x) => <span key={x.p} className="row" style={{ gap: 6 }}><span className="sw" style={{ width: 8, height: 8, borderRadius: 2, background: COULEURS_PRIORITE[x.p], display: "inline-block" }} />{x.p.charAt(0) + x.p.slice(1).toLowerCase()} <b>{x.n}</b></span>)}
          </div>
        </div>
      </div>

      <div className="grid dash-b" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="card-h"><div className="card-t"><span className="chip-ico g"><Icone nom="marche" taille={16} /></span><h2>Activité de collecte</h2></div><span className="small muted">14 derniers jours</span></div>
          <div className="cols">
            {activite.map((a, k) => (
              <div className="c" key={a.j}>
                <div className={"bar" + (a.n ? "" : " zero")} data-n={`${a.n} · ${formatDate(a.j)}`} style={{ height: `${(a.n / maxA) * 100}%`, animationDelay: `${k * 0.03}s` }} />
                <span className="lb">{k % 3 === 1 || k === 13 ? Number(a.j.slice(8)) : "\u00a0"}</span>
              </div>
            ))}
          </div>
          <div className="note" style={{ marginTop: 10 }}><Icone nom="horloge" taille={14} />Nombre d'informations entrées par jour de collecte.</div>
        </div>
        <div className="card">
          <div className="card-h"><div className="card-t"><span className="chip-ico b"><Icone nom="radar" taille={16} /></span><h2>Dernières informations</h2></div><Link href="/veille" className="more">Tout voir <Icone nom="fleche" taille={14} /></Link></div>
          <div className="timeline">
            {recents.map((i) => (
              <Link key={i.id} href={`/veille/${i.id}`} className="tl">
                <div className="d">{formatDate(i.datePublication)} · {DOMAINES[i.domaine]}</div>
                <div className="t">{i.titre}</div>
              </Link>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-h"><div className="card-t"><span className="chip-ico"><Icone nom="livre" taille={16} /></span><h2>Textes de référence</h2></div><Link href="/bibliotheque" className="more">Voir tout <Icone nom="fleche" taille={14} /></Link></div>
          {textes.slice(0, 5).map((t) => (
            <a key={t.id} href={t.url} target="_blank" rel="noreferrer" className="item">
              <div className="t row" style={{ gap: 6 }}>{t.reference} <Icone nom="externe" taille={13} className="muted" /></div>
              <div className="m">{t.intitule} · {t.organisation}</div>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}

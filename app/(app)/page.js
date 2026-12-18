import Link from "next/link";
import { DOMAINES, formatDate } from "../../lib/data";
import { getInformations, getTextes, getSources } from "../../lib/repo";
import { Prio, Dom } from "../../components/Badges";
export default async function Dashboard() {
  const [informations, textes, sources] = await Promise.all([getInformations(), getTextes(), getSources()]);
  const sourceById = (id) => sources.find((s) => s.id === id) || { nom: id };
  const alertes = informations.filter((i) => ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite));
  const aValider = informations.filter((i) => i.workflow === "a_valider").length;
  const parDomaine = Object.keys(DOMAINES).map((d) => [d, informations.filter((i) => i.domaine === d).length]);
  const max = Math.max(1, ...parDomaine.map(([, n]) => n));
  const recents = [...informations].sort((a, b) => b.datePublication.localeCompare(a.datePublication));
  return (
    <>
      <h1>Tableau de bord</h1>
      <p className="lead">Vue d'ensemble de la veille réglementaire, technologique, économique et stratégique.</p>
      <div className="grid kpis">
        <div className="card kpi"><div className="label">Informations collectées</div><div className="val">{informations.length}</div></div>
        <div className="card kpi"><div className="label">Alertes critiques et élevées</div><div className="val" style={{ color: "var(--high)" }}>{alertes.length}</div></div>
        <div className="card kpi"><div className="label">En attente de validation</div><div className="val">{aValider}</div></div>
        <div className="card kpi"><div className="label">Sources suivies</div><div className="val">{sources.length}</div></div>
      </div>
      <div className="grid two" style={{ marginTop: 16 }}>
        <div className="card">
          <h2>Alertes critiques et élevées</h2>
          {alertes.map((i) => (
            <Link key={i.id} href={`/veille/${i.id}`} className="item">
              <div className="row"><Prio p={i.priorite} /><span className="t">{i.titre}</span></div>
              <div className="m">{formatDate(i.datePublication)} · {sourceById(i.source).nom}</div>
            </Link>
          ))}
        </div>
        <div className="card">
          <h2>Répartition par domaine</h2>
          <div className="bars">
            {parDomaine.map(([d, n]) => (
              <div className="b" key={d}><span>{DOMAINES[d]}</span><div className="fill" style={{ width: `${(n / max) * 70}%`, opacity: n ? 1 : 0.15 }} /><strong>{n}</strong></div>
            ))}
          </div>
          <p className="m" style={{ color: "var(--quiet)", fontSize: 12.5 }}>Le domaine stratégique sera alimenté en V2 (signaux faibles).</p>
        </div>
      </div>
      <div className="grid two" style={{ marginTop: 16 }}>
        <div className="card">
          <h2>Dernières informations</h2>
          {recents.map((i) => (
            <Link key={i.id} href={`/veille/${i.id}`} className="item">
              <div className="t">{i.titre}</div>
              <div className="m"><Dom d={i.domaine} /> {formatDate(i.datePublication)}</div>
            </Link>
          ))}
        </div>
        <div className="card">
          <h2>Bibliothèque réglementaire</h2>
          {textes.map((t) => (
            <a key={t.id} href={t.url} target="_blank" rel="noreferrer" className="item">
              <div className="t">{t.reference}</div>
              <div className="m">{t.intitule} · {t.organisation}</div>
            </a>
          ))}
          <Link href="/bibliotheque">Voir la bibliothèque</Link>
        </div>
      </div>
    </>
  );
}

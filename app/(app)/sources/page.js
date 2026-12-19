import { getSources, getDerniereCollecte, modeBase } from "../../../lib/repo";
import BoutonCollecte from "../../../components/BoutonCollecte";
import PageHead from "../../../components/PageHead";
import Icone from "../../../components/Icones";
export const maxDuration = 300;
const FIAB = { A: "A : source primaire officielle", B: "B : presse spécialisée ou organisation reconnue", C: "C : source secondaire à recouper", D: "D : non vérifiée" };
const dt = (d) => d ? new Date(d).toLocaleString("fr-FR", { timeZone: "Africa/Brazzaville", dateStyle: "short", timeStyle: "short" }) : "—";

export default async function Sources() {
  const [sources, derniere] = await Promise.all([getSources(), getDerniereCollecte()]);
  const b = derniere?.details;
  return (
    <>
      <PageHead eyebrow="Référentiel" ico="sources" titre="Registre des sources" lead={`${sources.length} sources enregistrées. Collecte automatique chaque jour à 6 h (heure de Brazzaville) : lecture des flux RSS, pré-filtrage Congo/CEMAC et secteur, analyse par Claude, puis envoi en file « À valider ». Seuls le titre et le chapô publiés dans le flux sont lus.`}>{modeBase && <BoutonCollecte />}</PageHead>
      <div className="grid kpis stagger" style={{ marginBottom: 18 }}>
        <div className="card kpi" style={{ "--kc": "var(--brand)" }}><div className="label">Sources enregistrées</div><div className="val">{sources.length}</div></div>
        <div className="card kpi" style={{ "--kc": "var(--ok)" }}><div className="label">Collecte automatique</div><div className="val">{sources.filter((s) => s.collecte_active).length}</div></div>
        <div className="card kpi" style={{ "--kc": "var(--mid)" }}><div className="label">Sources primaires (A)</div><div className="val">{sources.filter((s) => s.fiabilite === "A").length}</div></div>
        <div className="card kpi" style={{ "--kc": "var(--accent)" }}><div className="label">Dernier passage : ajoutées</div><div className="val">{b ? b.retenus : "—"}</div></div>
      </div>
      {b && <div className="card small" style={{ marginBottom: 18, display: "flex", gap: 12, alignItems: "flex-start" }}><span className="chip-ico g"><Icone nom="horloge" taille={16} /></span><div>Dernier passage ({b.declencheur === "manuel" ? "manuel" : "planifié"}) le {dt(derniere.created_at)} : {b.candidats} article(s) à examiner, {b.analyses} analysé(s), <strong>{b.retenus} ajouté(s) à la validation</strong>, {b.ecartes} écarté(s){b.reportes ? `, ${b.reportes} reporté(s)` : ""}{b.erreurs ? `, ${b.erreurs} erreur(s)` : ""}.</div></div>}
      <div className="tablewrap"><table>
        <thead><tr><th>Source</th><th>Spécialisation</th><th>Fiabilité</th><th>Collecte</th><th>Dernier passage</th></tr></thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id}>
              <td><a href={s.url} target="_blank" rel="noreferrer"><strong>{s.nom}</strong></a><div style={{ color: "var(--quiet)", fontSize: 12 }}>{s.type}</div></td>
              <td>{s.specialisation || "—"}</td>
              <td><span className={`fiab fiab-${s.fiabilite}`} title={FIAB[s.fiabilite]}>{s.fiabilite}</span></td>
              <td>{s.collecte_active ? <span className="tag v-ok">Automatique</span> : <span className="tag">Manuelle</span>}</td>
              <td style={{ fontSize: 12.5 }}>{s.derniere_collecte ? <>{dt(s.derniere_collecte)}<br />{s.dernier_statut}</> : "Pas encore collectée"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p className="note"><Icone nom="bouclier" taille={14} />Fiabilité : A source primaire officielle · B presse spécialisée ou organisation reconnue · C source secondaire à recouper · D non vérifiée. Les informations collectées automatiquement sont marquées « Non vérifié » jusqu'à leur validation.</p>
    </>
  );
}

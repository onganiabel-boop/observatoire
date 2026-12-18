import { getSources, getDerniereCollecte, modeBase } from "../../../lib/repo";
import BoutonCollecte from "../../../components/BoutonCollecte";
export const maxDuration = 300;
const FIAB = { A: "A : source primaire officielle", B: "B : presse spécialisée ou organisation reconnue", C: "C : source secondaire à recouper", D: "D : non vérifiée" };
const dt = (d) => d ? new Date(d).toLocaleString("fr-FR", { timeZone: "Africa/Brazzaville", dateStyle: "short", timeStyle: "short" }) : "—";

export default async function Sources() {
  const [sources, derniere] = await Promise.all([getSources(), getDerniereCollecte()]);
  const b = derniere?.details;
  return (
    <>
      <h1>Registre des sources</h1>
      <p className="lead">{sources.length} sources enregistrées. Collecte automatique chaque jour à 6 h (heure de Brazzaville) : lecture des flux RSS, pré-filtrage Congo/CEMAC et secteur, analyse par Claude, puis envoi en file « À valider ». Seuls le titre et le chapô publiés dans le flux sont lus.</p>
      {b && <p style={{ fontSize: 13.5 }}>Dernier passage ({b.declencheur === "manuel" ? "manuel" : "planifié"}) le {dt(derniere.created_at)} : {b.candidats} article(s) à examiner, {b.analyses} analysé(s), <strong>{b.retenus} ajouté(s) à la validation</strong>, {b.ecartes} écarté(s){b.reportes ? `, ${b.reportes} reporté(s)` : ""}{b.erreurs ? `, ${b.erreurs} erreur(s)` : ""}.</p>}
      {modeBase && <BoutonCollecte />}
      <div className="tablewrap"><table>
        <thead><tr><th>Source</th><th>Spécialisation</th><th>Fiabilité</th><th>Collecte</th><th>Dernier passage</th></tr></thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id}>
              <td><a href={s.url} target="_blank" rel="noreferrer"><strong>{s.nom}</strong></a><div style={{ color: "var(--quiet)", fontSize: 12 }}>{s.type}</div></td>
              <td>{s.specialisation || "—"}</td>
              <td title={FIAB[s.fiabilite]}>{s.fiabilite}</td>
              <td>{s.collecte_active ? <span className="tag v-ok">Automatique</span> : <span className="tag">Manuelle</span>}</td>
              <td style={{ fontSize: 12.5 }}>{s.derniere_collecte ? <>{dt(s.derniere_collecte)}<br />{s.dernier_statut}</> : "Pas encore collectée"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p style={{ color: "var(--quiet)", fontSize: 12.5, marginTop: 12 }}>Fiabilité : A source primaire officielle · B presse spécialisée ou organisation reconnue · C source secondaire à recouper · D non vérifiée. Les informations collectées automatiquement sont marquées « Non vérifié » jusqu'à leur validation.</p>
    </>
  );
}

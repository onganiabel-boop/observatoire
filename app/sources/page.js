import { getSources } from "../../lib/repo";
const FIAB = { A: "A : source primaire officielle", B: "B : presse spécialisée ou organisation reconnue", C: "C : source secondaire à recouper", D: "D : non vérifiée" };
export default async function Sources() {
  const sources = await getSources();
  return (
    <>
      <h1>Registre des sources</h1>
      <p className="lead">{sources.length} sources enregistrées. La collecte automatique sera activée source par source en phase 4.</p>
      <div className="tablewrap"><table>
        <thead><tr><th>Source</th><th>Spécialisation</th><th>Type</th><th>Fiabilité</th><th>Collecte</th></tr></thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id}>
              <td><a href={s.url} target="_blank" rel="noreferrer"><strong>{s.nom}</strong></a></td>
              <td>{s.specialisation || "—"}</td>
              <td>{s.type}</td>
              <td title={FIAB[s.fiabilite]}>{s.fiabilite}</td>
              <td>{s.collecte_active ? <span className="tag v-ok">Active</span> : <span className="tag">Manuelle</span>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p style={{ color: "var(--quiet)", fontSize: 12.5, marginTop: 12 }}>Fiabilité : A source primaire officielle · B presse spécialisée ou organisation reconnue · C source secondaire à recouper · D non vérifiée.</p>
    </>
  );
}

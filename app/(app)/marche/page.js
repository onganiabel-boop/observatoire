import Link from "next/link";
import { getIndicateurs } from "../../../lib/repo";
export default async function Marche() {
  const indicateurs = await getIndicateurs();
  return (
    <>
      <h1>Observatoire du marché (V2)</h1>
      <p className="lead">Module prévu en V2. Aperçu : quelques indicateurs publics sourcés ; les données ARPCE (abonnés, trafic, revenus par opérateur) restent à intégrer.</p>
      <div className="tablewrap"><table>
        <thead><tr><th>Indicateur</th><th>Valeur</th><th>Période</th><th>Source</th></tr></thead>
        <tbody>
          {indicateurs.map((x, k) => (
            <tr key={k}>
              <td>{x.libelle}</td>
              <td>{x.valeur ?? <span className="na">Donnée non disponible</span>}</td>
              <td>{x.periode}</td>
              <td>{x.source ? <Link href={`/veille/${x.source}`}>Rapport GSMA</Link> : <span className="na">À collecter auprès de l'ARPCE</span>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p style={{ color: "var(--quiet)", fontSize: 12.5, marginTop: 12 }}>Aucune comparaison entre opérateurs n'est affichée tant que les données ne sont pas disponibles et comparables.</p>
    </>
  );
}

import Link from "next/link";
import { getIndicateurs } from "../../../lib/repo";
import PageHead from "../../../components/PageHead";
import Icone from "../../../components/Icones";
export default async function Marche() {
  const indicateurs = await getIndicateurs();
  return (
    <>
      <PageHead eyebrow="Analyse économique · V2" ico="marche" titre="Observatoire du marché" lead="Module prévu en V2. Aperçu : quelques indicateurs publics sourcés ; les données ARPCE (abonnés, trafic, revenus par opérateur) restent à intégrer." />
      <div className="tablewrap"><table>
        <thead><tr><th>Indicateur</th><th>Valeur</th><th>Période</th><th>Source</th></tr></thead>
        <tbody>
          {indicateurs.map((x, k) => (
            <tr key={k}>
              <td style={{ fontWeight: 600 }}>{x.libelle}</td>
              <td style={{ fontSize: 15, fontWeight: 700 }}>{x.valeur ?? <span className="na">Donnée non disponible</span>}</td>
              <td>{x.periode}</td>
              <td>{x.source ? <Link href={`/veille/${x.source}`}>Rapport GSMA</Link> : <span className="na">À collecter auprès de l'ARPCE</span>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p className="note"><Icone nom="bouclier" taille={14} />Aucune comparaison entre opérateurs n'est affichée tant que les données ne sont pas disponibles et comparables.</p>
    </>
  );
}

import Link from "next/link";
import { formatDate } from "../../../lib/data";
import { getInformations } from "../../../lib/repo";
import { Prio, Dom } from "../../../components/Badges";
export default async function Validation() {
  const informations = await getInformations();
  const liste = informations.filter((i) => i.workflow === "a_valider");
  return (
    <>
      <h1>File de validation</h1>
      <p className="lead">Aucune information n'entre dans un bulletin sans validation. {liste.length} information(s) en attente.</p>
      <div className="tablewrap"><table>
        <thead><tr><th>Priorité</th><th>Information</th><th>Domaine</th><th>Niveau requis</th><th>Publié le</th></tr></thead>
        <tbody>
          {liste.map((i) => (
            <tr key={i.id}>
              <td><Prio p={i.priorite} /></td>
              <td><Link href={`/veille/${i.id}`}>{i.titre}</Link></td>
              <td><Dom d={i.domaine} /></td>
              <td>{i.domaine === "reglementaire" && ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite) ? "Analyste + juriste" : "Analyste"}</td>
              <td>{formatDate(i.datePublication)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}

import Link from "next/link";
import { formatDate } from "../../../lib/data";
import { getInformations } from "../../../lib/repo";
import { Prio, Dom } from "../../../components/Badges";
import PageHead from "../../../components/PageHead";
import Icone from "../../../components/Icones";
export default async function Validation() {
  const informations = await getInformations();
  const liste = informations.filter((i) => i.workflow === "a_valider");
  const juriste = liste.filter((i) => i.domaine === "reglementaire" && ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite)).length;
  return (
    <>
      <PageHead eyebrow="Contrôle qualité" ico="valider" titre="File de validation" lead="Aucune information n'entre dans un bulletin sans validation humaine. Les textes réglementaires critiques ou élevés exigent un second niveau (juriste)." />
      <div className="grid kpis stagger" style={{ marginBottom: 18 }}>
        <div className="card kpi" style={{ "--kc": "var(--mid)" }}><div className="label">En attente</div><div className="val">{liste.length}</div></div>
        <div className="card kpi" style={{ "--kc": "var(--brand)" }}><div className="label">Double validation requise</div><div className="val">{juriste}</div></div>
        <div className="card kpi" style={{ "--kc": "var(--ok)" }}><div className="label">Déjà validées</div><div className="val">{informations.filter((i) => i.workflow?.startsWith("valide")).length}</div></div>
        <div className="card kpi" style={{ "--kc": "var(--low)" }}><div className="label">Rejetées</div><div className="val">{informations.filter((i) => i.workflow === "rejete").length}</div></div>
      </div>
      {liste.length === 0 ? <div className="card empty"><Icone nom="bouclier" taille={30} />La file est vide : toutes les informations ont été traitées.</div> : (
        <div className="tablewrap"><table>
          <thead><tr><th>Priorité</th><th>Information</th><th>Domaine</th><th>Niveau requis</th><th>Publié le</th><th></th></tr></thead>
          <tbody>
            {liste.map((i) => (
              <tr key={i.id}>
                <td><Prio p={i.priorite} /></td>
                <td style={{ maxWidth: 460 }}><Link href={`/veille/${i.id}`} style={{ color: "var(--ink)", fontWeight: 600 }}>{i.titre}</Link></td>
                <td><Dom d={i.domaine} /></td>
                <td>{i.domaine === "reglementaire" && ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite) ? <span className="tag d-reglementaire">Analyste + juriste</span> : <span className="tag">Analyste</span>}</td>
                <td style={{ whiteSpace: "nowrap" }}>{formatDate(i.datePublication)}</td>
                <td><Link href={`/veille/${i.id}`} className="btn sec" style={{ padding: "6px 12px", fontSize: 12.5 }}>Examiner</Link></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}

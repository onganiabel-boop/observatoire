import { formatDate } from "../../../lib/data";
import { getTextes } from "../../../lib/repo";
import PageHead from "../../../components/PageHead";
import Icone from "../../../components/Icones";
export default async function Bibliotheque() {
  const textes = await getTextes();
  const t = [...textes].sort((a, b) => b.datePublication.localeCompare(a.datePublication));
  return (
    <>
      <PageHead eyebrow="Référentiel juridique" ico="livre" titre="Bibliothèque réglementaire" lead={`${t.length} textes congolais, communautaires et internationaux, classés par date. Chargement initial à compléter avec la Direction juridique.`} />
      <div className="tablewrap"><table>
        <thead><tr><th>Référence</th><th>Intitulé</th><th>Type</th><th>Organisation</th><th>Date</th><th>Thème</th><th>Statut</th><th>Vérification</th></tr></thead>
        <tbody>
          {t.map((x) => (
            <tr key={x.id}>
              <td><a href={x.url} target="_blank" rel="noreferrer" className="row" style={{ gap: 5, flexWrap: "nowrap" }}><strong>{x.reference}</strong><Icone nom="externe" taille={13} /></a></td>
              <td>{x.intitule}</td><td>{x.type}</td><td>{x.organisation}</td><td style={{ whiteSpace: "nowrap" }}>{formatDate(x.datePublication)}</td><td>{x.theme}</td><td>{x.statut}</td>
              <td><span className={"tag " + (x.verification.startsWith("À") ? "" : "v-ok")}>{x.verification}</span></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-h"><div className="card-t"><span className="chip-ico o"><Icone nom="liste" taille={16} /></span><h2>À inventorier</h2></div></div>
        <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.9 }}>
          <li>Loi sur la protection des données à caractère personnel (2019) : numéro et date à confirmer.</li>
          <li>Loi sur la lutte contre la cybercriminalité (2020) : numéro à confirmer.</li>
          <li>Texte de création de l'ANSSI : référence à confirmer.</li>
          <li>Décrets et décisions d'application des lois n° 9-2009 et n° 11-2009 (licences, interconnexion, numérotation, QoS, spectre).</li>
          <li>Directives et règlements CEMAC sur les communications électroniques et la cybersécurité.</li>
        </ul>
      </div>
    </>
  );
}

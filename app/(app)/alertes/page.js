import Link from "next/link";
import { PRIORITES, formatDate, DOMAINES } from "../../../lib/data";
import { getInformations } from "../../../lib/repo";
import { Prio } from "../../../components/Badges";
const NIVEAUX = {
  CRITIQUE: "Événement susceptible d'affecter immédiatement le secteur ou la continuité des services.",
  "ÉLEVÉE": "Évolution importante nécessitant une attention rapide de l'ARPCE.",
  MOYENNE: "Évolution présentant un intérêt réglementaire, technologique ou économique.",
  FAIBLE: "Information générale à conserver pour référence.",
};
export default async function Alertes() {
  const informations = await getInformations();
  return (
    <>
      <h1>Alertes et notifications</h1>
      <p className="lead">Notifications par niveau de criticité. Envoi par courriel et abonnements par domaine actifs à partir de la phase 3.</p>
      {PRIORITES.map((p) => {
        const l = informations.filter((i) => i.priorite === p);
        return (
          <div className="card" key={p} style={{ marginBottom: 12 }}>
            <div className="row"><Prio p={p} /><span style={{ color: "var(--quiet)" }}>{NIVEAUX[p]}</span></div>
            {l.length === 0 ? <p className="empty">Aucune alerte de ce niveau.</p> : l.map((i) => (
              <Link key={i.id} href={`/veille/${i.id}`} className="item">
                <div className="t">{i.titre}</div>
                <div className="m">{DOMAINES[i.domaine]} · {formatDate(i.datePublication)}</div>
              </Link>
            ))}
          </div>
        );
      })}
    </>
  );
}

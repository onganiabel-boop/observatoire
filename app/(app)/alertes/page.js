import Link from "next/link";
import { PRIORITES, formatDate, DOMAINES } from "../../../lib/data";
import { getInformations } from "../../../lib/repo";
import { Prio } from "../../../components/Badges";
import PageHead from "../../../components/PageHead";
import Icone from "../../../components/Icones";
const NIVEAUX = {
  CRITIQUE: "Événement susceptible d'affecter immédiatement le secteur ou la continuité des services.",
  "ÉLEVÉE": "Évolution importante nécessitant une attention rapide de l'ARPCE.",
  MOYENNE: "Évolution présentant un intérêt réglementaire, technologique ou économique.",
  FAIBLE: "Information générale à conserver pour référence.",
};
export default async function Alertes() {
  const informations = (await getInformations()).filter((i) => i.workflow !== "rejete");
  return (
    <>
      <PageHead eyebrow="Pilotage" ico="cloche" titre="Alertes et notifications" lead="Informations classées par niveau de criticité. L'envoi par courriel et les abonnements par domaine sont prévus dans une prochaine version." />
      <div className="grid two stagger">
        {PRIORITES.map((p) => {
          const l = informations.filter((i) => i.priorite === p).sort((a, b) => b.datePublication.localeCompare(a.datePublication));
          return (
            <div className={`card pc-${p}`} key={p} style={{ borderTop: "3px solid var(--pc)" }}>
              <div className="lvl"><Prio p={p} /><span className="n">{l.length}</span></div>
              <p className="small muted" style={{ marginTop: 0 }}>{NIVEAUX[p]}</p>
              {l.length === 0 ? <div className="empty" style={{ padding: 14 }}>Aucune alerte de ce niveau.</div> : l.map((i) => (
                <Link key={i.id} href={`/veille/${i.id}`} className="item">
                  <div className="t">{i.titre}</div>
                  <div className="m">{DOMAINES[i.domaine]} · {formatDate(i.datePublication)}</div>
                </Link>
              ))}
            </div>
          );
        })}
      </div>
      <p className="note"><Icone nom="bouclier" taille={14} />Les informations rejetées lors de la validation n'apparaissent pas ici.</p>
    </>
  );
}

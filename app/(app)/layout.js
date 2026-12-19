import AppShell from "../../components/AppShell";
import { getInformations, modeBase } from "../../lib/repo";
export const dynamic = "force-dynamic";
export default async function AppLayout({ children }) {
  const informations = await getInformations();
  const compteurs = {
    alertes: informations.filter((i) => ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite) && i.workflow !== "rejete").length,
    aValider: informations.filter((i) => i.workflow === "a_valider").length,
  };
  return <AppShell compteurs={compteurs} modeBase={modeBase}>{children}</AppShell>;
}

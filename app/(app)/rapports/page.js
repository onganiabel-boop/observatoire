import Rapport from "../../../components/Rapport";
import { getInformations, getSources } from "../../../lib/repo";
export default async function Page() {
  const [informations, sources] = await Promise.all([getInformations(), getSources()]);
  return <Rapport informations={informations} sources={sources} />;
}

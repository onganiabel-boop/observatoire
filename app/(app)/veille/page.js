import { Suspense } from "react";
import Veille from "../../../components/Veille";
import { getInformations, getSources } from "../../../lib/repo";
export default async function Page() {
  const [informations, sources] = await Promise.all([getInformations(), getSources()]);
  return <Suspense><Veille informations={informations} sources={sources} /></Suspense>;
}

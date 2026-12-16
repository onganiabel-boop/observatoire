import "./globals.css";
import Nav from "../components/Nav";
import { informations, DATE_COLLECTE, formatDate } from "../lib/data";
export const metadata = { title: "Observatoire de veille ARPCE (prototype)", robots: { index: false, follow: false } };
export default function RootLayout({ children }) {
  const nbAlertes = informations.filter((i) => ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite)).length;
  return (
    <html lang="fr">
      <body>
        <div className="shell">
          <Nav />
          <div className="main">
            <div className="top">
              <form action="/veille"><input name="q" placeholder="Rechercher un texte, une référence, un opérateur…" /></form>
              <a className="bell" href="/alertes">Notifications ({nbAlertes})</a>
            </div>
            <div className="banner">
              Prototype Phase 2. Contenu réel limité à quelques informations collectées manuellement le {formatDate(DATE_COLLECTE)} ; la collecte automatique et la validation humaine ne sont pas encore actives. Les analyses IA ne sont pas validées par l'ARPCE.
            </div>
            <div className="content">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}

import "./globals.css";
import Nav from "../components/Nav";
import { getInformations, modeBase } from "../lib/repo";
export const metadata = { title: "Observatoire de veille stratégique · ARPCE", robots: { index: false, follow: false }, appleWebApp: { capable: true, title: "Veille ARPCE", statusBarStyle: "black-translucent" } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#8e2f27" };
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }) {
  const informations = await getInformations();
  const nbAlertes = informations.filter((i) => ["CRITIQUE", "ÉLEVÉE"].includes(i.priorite)).length;
  return (
    <html lang="fr">
      <body>
        <div className="shell">
          <Nav />
          <div className="main">
            <div className="flag" />
            <div className="top">
              <form action="/veille"><input name="q" placeholder="Rechercher un texte, une référence, un opérateur…" /></form>
              <a className="bell" href="/alertes" aria-label={`Alertes : ${nbAlertes}`}><span className="hide-sm">Notifications</span><span className="show-sm">Alertes</span> ({nbAlertes})</a>
            </div>
            <div className="banner">
              Version de travail (phase 3). {modeBase ? "Données enregistrées en base." : "Mode hors ligne : données statiques."} Contenu réel limité à quelques informations collectées manuellement ; la collecte automatique n'est pas encore active. Les analyses IA ne valent pas validation par l'ARPCE.
            </div>
            <div className="content">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}

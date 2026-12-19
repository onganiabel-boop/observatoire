"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icone from "./Icones";

const SECTIONS = [
  ["Pilotage", [
    ["/", "Tableau de bord", "tableau"],
    ["/alertes", "Alertes", "cloche", "alertes"],
  ]],
  ["Veille", [
    ["/veille", "Centre de veille", "radar"],
    ["/validation", "À valider", "valider", "aValider"],
    ["/bibliotheque", "Bibliothèque réglementaire", "livre"],
  ]],
  ["Production", [
    ["/rapports", "Rapports", "rapport"],
    ["/sources", "Sources", "sources"],
    ["/marche", "Marché", "marche", null, "V2"],
  ]],
];

function Horloge() {
  const [t, setT] = useState(null);
  useEffect(() => {
    const maj = () => setT(new Date().toLocaleString("fr-FR", { timeZone: "Africa/Brazzaville", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
    maj();
    const id = setInterval(maj, 30000);
    return () => clearInterval(id);
  }, []);
  if (!t) return null;
  return <span className="clock" title="Heure de Brazzaville"><Icone nom="horloge" taille={15} />{t} · Brazzaville</span>;
}

export default function AppShell({ compteurs, modeBase, children }) {
  const p = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const recherche = useRef(null);
  useEffect(() => { setOuvert(false); }, [p]);
  useEffect(() => {
    const k = (e) => {
      const champ = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !champ)) { e.preventDefault(); recherche.current?.focus(); }
      if (e.key === "Escape") setOuvert(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <div className="shell">
      <nav className={"side" + (ouvert ? " open" : "")} aria-label="Navigation principale">
        <div className="flag" />
        <div className="brandbar">
          <span className="logobox" role="img" aria-label="Logo de l'ARPCE" />
          <div>
            <div className="brand-t">Observatoire de veille</div>
            <div className="brand-s">ARPCE · Congo-Brazzaville</div>
          </div>
        </div>
        <div className="links">
          {SECTIONS.map(([titre, liens]) => (
            <div key={titre}>
              <div className="nav-sec">{titre}</div>
              {liens.map(([href, label, ico, cpt, soon]) => {
                const active = href === "/" ? p === "/" : p.startsWith(href);
                const n = cpt ? compteurs[cpt] : 0;
                return (
                  <Link key={href} href={href} className={"lnk" + (active ? " active" : "")} aria-current={active ? "page" : undefined}>
                    <Icone nom={ico} />{label}
                    {n > 0 && <span className={"cnt" + (cpt === "alertes" ? " hot" : "")}>{n}</span>}
                    {soon && <span className="soon">{soon}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
        <div className="side-foot">
          <span className={"pulse" + (modeBase ? "" : " off")} />
          <span>{modeBase ? "Collecte automatique active · 6 h chaque jour" : "Mode hors ligne · données statiques"}</span>
        </div>
      </nav>
      <div className={"overlay" + (ouvert ? " open" : "")} onClick={() => setOuvert(false)} />
      <div className="main">
        <header className="top">
          <button className="icon-btn burger" aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
            <Icone nom={ouvert ? "fermer" : "menu"} />
          </button>
          <span className="agence">Agence de Régulation des Postes et des Communications Électroniques</span>
          <form action="/veille" className="search" role="search" style={{ marginLeft: "auto" }}>
            <Icone nom="recherche" taille={16} />
            <input ref={recherche} name="q" placeholder="Rechercher un texte, un opérateur, une référence…" aria-label="Rechercher" />
            <span className="kbd">Ctrl K</span>
          </form>
          <div className="top-r" style={{ marginLeft: 0 }}>
            <Horloge />
            <Link className="icon-btn" href="/alertes" aria-label={`Alertes : ${compteurs.alertes}`}>
              <Icone nom="cloche" />
              {compteurs.alertes > 0 && <span className="dot">{compteurs.alertes}</span>}
            </Link>
            <span className="avatar" title="ARPCE">AR</span>
          </div>
        </header>
        <div className="banner">
          <Icone nom="ia" taille={16} />
          <span>Version de travail. {modeBase ? "Données enregistrées en base." : "Mode hors ligne : données statiques."} Les informations sont collectées automatiquement, analysées par IA puis soumises à validation humaine. Les analyses IA ne valent pas validation par l'ARPCE.</span>
        </div>
        <main className="content" key={p}>{children}</main>
      </div>
    </div>
  );
}

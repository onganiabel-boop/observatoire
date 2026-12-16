"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const LIENS = [
  ["/", "Tableau de bord"],
  ["/veille", "Centre de veille"],
  ["/bibliotheque", "Bibliothèque réglementaire"],
  ["/validation", "À valider"],
  ["/alertes", "Alertes"],
  ["/rapports", "Rapports"],
  ["/sources", "Sources"],
  ["/marche", "Marché (V2)"],
];
export default function Nav() {
  const p = usePathname();
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => { setOuvert(false); }, [p]);
  return (
    <nav className={"side" + (ouvert ? " open" : "")}>
      <div className="brandbar">
        {/* Logo officiel servi depuis le site de l'ARPCE */}
        <span className="logobox" role="img" aria-label="Logo de l'ARPCE" />
        <div style={{ flex: 1 }}>
          <div className="logo" style={{ padding: 0 }}>Observatoire de veille</div>
          <div className="sub" style={{ padding: 0 }}>ARPCE · Congo-Brazzaville</div>
        </div>
        <button className="burger" aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
          {ouvert ? "✕" : "☰"}
        </button>
      </div>
      <div className="links">
        {LIENS.map(([href, label]) => {
          const active = href === "/" ? p === "/" : p.startsWith(href);
          return (
            <Link key={href} href={href} className={(active ? "active " : "") + (href === "/marche" ? "v2" : "")}>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

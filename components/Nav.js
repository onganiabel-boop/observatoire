"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const LIENS = [
  ["/", "Tableau de bord"],
  ["/veille", "Centre de veille"],
  ["/bibliotheque", "Bibliothèque réglementaire"],
  ["/validation", "À valider"],
  ["/alertes", "Alertes"],
  ["/rapports", "Rapports"],
  ["/marche", "Marché (V2)"],
];
export default function Nav() {
  const p = usePathname();
  return (
    <nav className="side">
      <div className="brandbar">
        {/* Logo officiel servi depuis le site de l'ARPCE */}
        <img src="https://www.arpce.cg/images/logo/logo.jpg" alt="Logo de l'ARPCE" onError={(e) => { e.currentTarget.style.display = "none"; }} />
        <div>
          <div className="logo" style={{ padding: 0 }}>Observatoire de veille</div>
          <div className="sub" style={{ padding: 0 }}>ARPCE · Congo-Brazzaville</div>
        </div>
      </div>
      {LIENS.map(([href, label]) => {
        const active = href === "/" ? p === "/" : p.startsWith(href);
        return (
          <Link key={href} href={href} className={(active ? "active " : "") + (href === "/marche" ? "v2" : "")}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

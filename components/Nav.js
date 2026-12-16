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
      <div className="logo">Observatoire de veille</div>
      <div className="sub">ARPCE · Congo-Brazzaville</div>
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

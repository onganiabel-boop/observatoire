"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DOMAINES, PRIORITES, formatDate } from "../lib/data";
import { Prio, Verif, Dom, Flux } from "./Badges";
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export default function Veille({ informations, sources }) {
  const sourceById = (id) => sources.find((s) => s.id === id) || { nom: id };
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") || "");
  const [dom, setDom] = useState("");
  const [prio, setPrio] = useState("");
  const [src, setSrc] = useState("");
  const [acteur, setActeur] = useState("");
  const acteurs = [...new Set(informations.flatMap((i) => i.acteurs))].sort();
  const res = useMemo(() => informations
    .filter((i) => !dom || i.domaine === dom)
    .filter((i) => !prio || i.priorite === prio)
    .filter((i) => !src || i.source === src)
    .filter((i) => !acteur || i.acteurs.includes(acteur))
    .filter((i) => !q || norm([i.titre, i.resume, i.pays, ...i.acteurs, ...i.faits].join(" ")).includes(norm(q)))
    .sort((a, b) => b.datePublication.localeCompare(a.datePublication)), [q, dom, prio, src, acteur, informations]);
  return (
    <>
      <h1>Centre de veille</h1>
      <p className="lead">Flux centralisé, filtrable par domaine, priorité, source et acteur. {res.length} résultat(s).</p>
      <div className="filters">
        <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mot-clé" />
        <select value={dom} onChange={(e) => setDom(e.target.value)}><option value="">Tous les domaines</option>{Object.entries(DOMAINES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={prio} onChange={(e) => setPrio(e.target.value)}><option value="">Toutes priorités</option>{PRIORITES.map((p) => <option key={p}>{p}</option>)}</select>
        <select value={src} onChange={(e) => setSrc(e.target.value)}><option value="">Toutes les sources</option>{sources.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}</select>
        <select value={acteur} onChange={(e) => setActeur(e.target.value)}><option value="">Tous les acteurs</option>{acteurs.map((a) => <option key={a}>{a}</option>)}</select>
      </div>
      <div className="card">
        {res.length === 0 && <p className="empty">Aucune information ne correspond à ces critères.</p>}
        {res.map((i) => (
          <Link key={i.id} href={`/veille/${i.id}`} className="item">
            <div className="row"><Prio p={i.priorite} /><span className="t">{i.titre}</span></div>
            <div className="m">{i.resume}</div>
            <div className="m row"><Dom d={i.domaine} /><Verif v={i.verification} /><Flux w={i.workflow} /><span>Publié le {formatDate(i.datePublication)} · Collecté le {formatDate(i.dateCollecte)} · {sourceById(i.source).nom}</span></div>
          </Link>
        ))}
      </div>
      <p style={{ color: "var(--quiet)", fontSize: 12.5, marginTop: 12 }}>Détection des doublons : active dès la collecte automatique (empreinte du document et similarité des titres).</p>
    </>
  );
}

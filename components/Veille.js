"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DOMAINES, PRIORITES, formatDate } from "../lib/data";
import { Prio, Verif, Dom, Flux } from "./Badges";
import Icone from "./Icones";
import PageHead from "./PageHead";
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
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
  const filtresActifs = q || dom || prio || src || acteur;
  const reset = () => { setQ(""); setDom(""); setPrio(""); setSrc(""); setActeur(""); };
  return (
    <>
      <PageHead eyebrow="Veille" ico="radar" titre="Centre de veille" lead="Flux centralisé de l'information collectée, filtrable par domaine, priorité, source et acteur.">
        <span className="tag" style={{ fontSize: 13, padding: "6px 12px" }}><b style={{ marginRight: 4 }}>{res.length}</b> résultat(s)</span>
      </PageHead>
      <div className="toolbar">
        <div className="filters">
          <div className="field"><Icone nom="recherche" taille={15} /><input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mot-clé, opérateur, pays…" aria-label="Mot-clé" /></div>
          <select value={dom} onChange={(e) => setDom(e.target.value)} aria-label="Domaine"><option value="">Tous les domaines</option>{Object.entries(DOMAINES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Source"><option value="">Toutes les sources</option>{sources.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}</select>
          <select value={acteur} onChange={(e) => setActeur(e.target.value)} aria-label="Acteur"><option value="">Tous les acteurs</option>{acteurs.map((a) => <option key={a}>{a}</option>)}</select>
          <button type="button" className="btn sec" onClick={reset} disabled={!filtresActifs}><Icone nom="fermer" taille={14} />Réinitialiser</button>
        </div>
        <div className="chips" role="group" aria-label="Priorité">
          <button type="button" className={"chip" + (!prio ? " on" : "")} onClick={() => setPrio("")}>Toutes priorités</button>
          {PRIORITES.map((p) => (
            <button type="button" key={p} className={"chip" + (prio === p ? " on" : "")} onClick={() => setPrio(prio === p ? "" : p)}>
              {p.charAt(0) + p.slice(1).toLowerCase()} <span className="n">{informations.filter((i) => i.priorite === p).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="feed">
        {res.length === 0 && <div className="card empty"><Icone nom="filtre" taille={28} />Aucune information ne correspond à ces critères.</div>}
        {res.map((i) => (
          <Link key={i.id} href={`/veille/${i.id}`} className={`feed-card pc-${i.priorite}`}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row" style={{ gap: 6 }}><Prio p={i.priorite} /><Dom d={i.domaine} /><Verif v={i.verification} /><Flux w={i.workflow} /></div>
              <div className="t">{i.titre}</div>
              <div className="r">{i.resume}</div>
              <div className="m">
                <span><Icone nom="sources" taille={13} />{sourceById(i.source).nom}</span>
                <span><Icone nom="doc" taille={13} />Publié le {formatDate(i.datePublication)}</span>
                <span><Icone nom="horloge" taille={13} />Collecté le {formatDate(i.dateCollecte)}</span>
                {i.pays && <span><Icone nom="globe" taille={13} />{i.pays}</span>}
              </div>
            </div>
            <Icone nom="fleche" className="go" />
          </Link>
        ))}
      </div>
      <p className="note"><Icone nom="bouclier" taille={14} />Détection des doublons active à la collecte (empreinte du document et similarité des titres).</p>
    </>
  );
}

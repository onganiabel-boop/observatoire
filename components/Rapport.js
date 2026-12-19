"use client";
import { useState } from "react";
import { DOMAINES, formatDate } from "../lib/data";
import PageHead from "./PageHead";
import Icone from "./Icones";
const TYPES = { quotidien: "Bulletin quotidien", hebdo: "Synthèse hebdomadaire", mensuel: "Rapport mensuel", note: "Note d'analyse stratégique", theme: "Rapport thématique" };
export default function Rapport({ informations, sources }) {
  const sourceById = (id) => sources.find((s) => s.id === id) || { nom: id };
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const [type, setType] = useState("hebdo");
  const [inclureNonValide, setInclure] = useState(false);
  const items = informations.filter((i) => i.workflow !== "rejete" && (inclureNonValide || i.workflow.startsWith("valide")));
  const exportWord = () => {
    const html = document.getElementById("rapport").outerHTML;
    const doc = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>${TYPES[type]}</title></head><body style="font-family:Calibri,Arial">${html}</body></html>`;
    const blob = new Blob(["﻿", doc], { type: "application/msword" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${TYPES[type].replace(/\W+/g, "-")}-${aujourdhui}.doc`;
    a.click();
  };
  return (
    <>
      <PageHead eyebrow="Production" ico="rapport" titre="Générateur de rapports" lead="Choisissez un gabarit, puis exportez en PDF (impression) ou en Word. Seules les informations validées sont incluses par défaut." />
      <div className="toolbar row noprint">
        <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: 260 }}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="inline row" style={{ gap: 8, flex: 1 }}><input type="checkbox" checked={inclureNonValide} onChange={(e) => setInclure(e.target.checked)} /> Inclure les informations non validées (version de travail)</label>
        <button className="btn" onClick={() => window.print()}><Icone nom="imprimer" taille={15} />Exporter en PDF</button>
        <button className="btn sec" onClick={exportWord}><Icone nom="doc" taille={15} />Exporter en Word</button>
      </div>
      <div className="report" id="rapport">
        <div style={{ borderTop: "6px solid #b73e33", paddingTop: 10, fontSize: 12, color: "#b73e33", fontWeight: 600 }}>ARPCE · Observatoire de veille stratégique · Diffusion interne</div>
        <h2 style={{ fontSize: 20, margin: "6px 0", color: "#8e2f27" }}>{TYPES[type]}</h2>
        <div style={{ fontSize: 12.5, color: "#5b6675" }}>Édité le {formatDate(aujourdhui)} · {items.length} information(s)</div>
        {inclureNonValide && <p style={{ color: "#b42318", fontSize: 12.5 }}>Version de démonstration : contient des informations non encore validées par l'ARPCE.</p>}
        {Object.entries(DOMAINES).map(([d, label]) => {
          const l = items.filter((i) => i.domaine === d);
          return (
            <div key={d}>
              <h3>{label}</h3>
              {l.length === 0 ? <p style={{ fontStyle: "italic", color: "#5b6675" }}>Rien à signaler sur la période.</p> : l.map((i) => (
                <div key={i.id} style={{ marginBottom: 10 }}>
                  <strong>[{i.priorite}] {i.titre}</strong>
                  <div>{i.resume}</div>
                  <div style={{ fontSize: 12, color: "#5b6675" }}>Source : {sourceById(i.source).nom}, publié le {formatDate(i.datePublication)} · {i.url}</div>
                </div>
              ))}
            </div>
          );
        })}
        <p style={{ fontSize: 11.5, color: "#5b6675", marginTop: 20 }}>Les synthèses générées par IA constituent une aide à la décision, non opposable, et ne valent pas interprétation juridique officielle de l'ARPCE.</p>
      </div>
    </>
  );
}

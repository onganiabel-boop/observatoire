"use client";
import { useState } from "react";
import { informations, DOMAINES, formatDate, sourceById, DATE_COLLECTE } from "../lib/data";
const TYPES = { quotidien: "Bulletin quotidien", hebdo: "Synthèse hebdomadaire", mensuel: "Rapport mensuel", note: "Note d'analyse stratégique", theme: "Rapport thématique" };
export default function Rapport() {
  const [type, setType] = useState("hebdo");
  const [inclureNonValide, setInclure] = useState(true);
  const items = informations.filter((i) => inclureNonValide || i.workflow !== "a_valider");
  const exportWord = () => {
    const html = document.getElementById("rapport").outerHTML;
    const doc = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>${TYPES[type]}</title></head><body style="font-family:Calibri,Arial">${html}</body></html>`;
    const blob = new Blob(["﻿", doc], { type: "application/msword" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${TYPES[type].replace(/\W+/g, "-")}-${DATE_COLLECTE}.doc`;
    a.click();
  };
  return (
    <>
      <h1>Générateur de rapports</h1>
      <p className="lead">Choisissez un gabarit, puis exportez en PDF (impression) ou en Word.</p>
      <div className="row noprint" style={{ marginBottom: 16 }}>
        <select value={type} onChange={(e) => setType(e.target.value)} style={{ width: 260 }}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={inclureNonValide} onChange={(e) => setInclure(e.target.checked)} /> Inclure les informations non validées (prototype uniquement)</label>
        <button className="btn" onClick={() => window.print()}>Exporter en PDF</button>
        <button className="btn sec" onClick={exportWord}>Exporter en Word</button>
      </div>
      <div className="report" id="rapport">
        <div style={{ fontSize: 12, color: "#5b6675" }}>ARPCE · Observatoire de veille stratégique · Diffusion interne</div>
        <h2 style={{ fontSize: 20, margin: "6px 0" }}>{TYPES[type]}</h2>
        <div style={{ fontSize: 12.5, color: "#5b6675" }}>Édité le {formatDate(DATE_COLLECTE)} · {items.length} information(s)</div>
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

"use client";
import { useState } from "react";
import { PRIORITES } from "../lib/data";
export default function ValidationBox({ prioriteIA }) {
  const [p, setP] = useState(prioriteIA);
  const [done, setDone] = useState("");
  return (
    <div className="card">
      <h2>Validation humaine</h2>
      <p style={{ color: "var(--quiet)", marginTop: 0 }}>Niveau 1 : analyste. Niveau 2 : juriste, obligatoire pour les textes réglementaires de priorité ÉLEVÉE ou CRITIQUE.</p>
      <label>Priorité retenue<select value={p} onChange={(e) => setP(e.target.value)} style={{ marginTop: 4 }}>{PRIORITES.map((x) => <option key={x}>{x}</option>)}</select></label>
      <textarea placeholder="Commentaire du validateur" style={{ width: "100%", marginTop: 10, minHeight: 70, padding: 8, borderRadius: 8, border: "1px solid var(--line)", fontFamily: "inherit" }} />
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn" onClick={() => setDone("Validé")}>Valider</button>
        <button className="btn sec" onClick={() => setDone("Corrigé")}>Corriger</button>
        <button className="btn sec" onClick={() => setDone("Rejeté")}>Rejeter</button>
      </div>
      {done && <p style={{ color: "var(--quiet)", fontSize: 12.5 }}>Démonstration : « {done} » avec la priorité {p}. Rien n'est enregistré dans ce prototype.</p>}
    </div>
  );
}

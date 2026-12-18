"use client";
import { useActionState } from "react";
import { PRIORITES, WORKFLOW } from "../lib/data";
import { valider } from "../app/(app)/veille/[id]/actions";

const DECISIONS = { valide: "Validé", corrige: "Corrigé", rejete: "Rejeté" };

export default function ValidationBox({ id, prioriteIA, prioriteActuelle, workflow, reglementaire, validations }) {
  const [etat, action, enCours] = useActionState(valider, null);
  const niveauRequis = reglementaire && ["CRITIQUE", "ÉLEVÉE"].includes(prioriteActuelle) ? 2 : 1;
  const niveauDefaut = workflow === "valide_n1" && niveauRequis === 2 ? 2 : 1;
  return (
    <div className="card">
      <h2>Validation humaine</h2>
      <p style={{ color: "var(--quiet)", marginTop: 0 }}>
        Statut : <strong>{WORKFLOW[workflow]}</strong>. Niveau requis : {niveauRequis === 2 ? "analyste puis juriste" : "analyste"}.
      </p>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <div className="grid two" style={{ gap: 10 }}>
          <label>Niveau<select name="niveau" defaultValue={niveauDefaut}><option value="1">1 : analyste</option><option value="2">2 : juriste</option></select></label>
          <label>Priorité retenue<select name="priorite" defaultValue={prioriteActuelle || prioriteIA}>{PRIORITES.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <input type="text" name="validateur" placeholder="Nom et fonction du validateur" style={{ marginTop: 10 }} required />
        <textarea name="commentaire" placeholder="Commentaire (obligatoire pour corriger ou rejeter)" style={{ width: "100%", marginTop: 10, minHeight: 60, padding: 8, borderRadius: 8, border: "1px solid var(--line)", fontFamily: "inherit" }} />
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn" name="decision" value="valide" disabled={enCours}>Valider</button>
          <button className="btn sec" name="decision" value="corrige" disabled={enCours}>Corriger</button>
          <button className="btn sec" name="decision" value="rejete" disabled={enCours}>Rejeter</button>
        </div>
      </form>
      {etat?.erreur && <p className="na">{etat.erreur}</p>}
      {etat?.ok && <p style={{ color: "var(--ok)" }}>{etat.ok}</p>}
      <h2 style={{ marginTop: 16, fontSize: 14 }}>Historique</h2>
      {validations.length === 0 ? <p className="empty">Aucune décision enregistrée.</p> : (
        <ul style={{ paddingLeft: 18, margin: 0 }}>
          {validations.map((v, k) => (
            <li key={k} style={{ fontSize: 13 }}>
              {new Date(v.created_at).toLocaleString("fr-FR")} : {DECISIONS[v.decision]} (niveau {v.niveau}) par {v.validateur}, priorité {v.priorite_retenue}{v.commentaire ? ` : « ${v.commentaire} »` : ""}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

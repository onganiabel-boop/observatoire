"use client";
import { useActionState } from "react";
import { PRIORITES, WORKFLOW } from "../lib/data";
import { valider } from "../app/(app)/veille/[id]/actions";
import Icone from "./Icones";

const DECISIONS = { valide: "Validé", corrige: "Corrigé", rejete: "Rejeté" };

export default function ValidationBox({ id, prioriteIA, prioriteActuelle, workflow, reglementaire, validations }) {
  const [etat, action, enCours] = useActionState(valider, null);
  const niveauRequis = reglementaire && ["CRITIQUE", "ÉLEVÉE"].includes(prioriteActuelle) ? 2 : 1;
  const niveauDefaut = workflow === "valide_n1" && niveauRequis === 2 ? 2 : 1;
  return (
    <div className="card" style={{ position: "sticky", top: 84 }}>
      <div className="card-h"><div className="card-t"><span className="chip-ico g"><Icone nom="valider" taille={16} /></span><h2>Validation humaine</h2></div></div>
      <div className="row small" style={{ marginBottom: 14, gap: 6 }}>
        <span className={"tag " + (workflow?.startsWith("valide") ? "v-ok" : "")}>{WORKFLOW[workflow]}</span>
        <span className="tag">Requis : {niveauRequis === 2 ? "analyste puis juriste" : "analyste"}</span>
      </div>
      <form action={action} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input type="hidden" name="id" value={id} />
        <div className="grid two" style={{ gap: 10 }}>
          <label>Niveau<select name="niveau" defaultValue={niveauDefaut}><option value="1">1 : analyste</option><option value="2">2 : juriste</option></select></label>
          <label>Priorité retenue<select name="priorite" defaultValue={prioriteActuelle || prioriteIA}>{PRIORITES.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <label>Validateur<input type="text" name="validateur" placeholder="Nom et fonction" required /></label>
        <label>Commentaire<textarea name="commentaire" placeholder="Obligatoire pour corriger ou rejeter" style={{ minHeight: 72, resize: "vertical" }} /></label>
        <div className="row" style={{ marginTop: 4 }}>
          <button className="btn" name="decision" value="valide" disabled={enCours}>{enCours ? <span className="spin" /> : <Icone nom="valider" taille={15} />}Valider</button>
          <button className="btn sec" name="decision" value="corrige" disabled={enCours}>Corriger</button>
          <button className="btn danger" name="decision" value="rejete" disabled={enCours}>Rejeter</button>
        </div>
      </form>
      {etat?.erreur && <p className="notice err" role="alert">{etat.erreur}</p>}
      {etat?.ok && <p className="notice ok" role="status">{etat.ok}</p>}
      <h3 style={{ margin: "20px 0 10px" }}>Historique des décisions</h3>
      {validations.length === 0 ? <p className="small muted" style={{ margin: 0 }}>Aucune décision enregistrée.</p> : (
        <ul className="histo">
          {validations.map((v, k) => (
            <li key={k}>
              <b>{DECISIONS[v.decision]}</b> (niveau {v.niveau}) par {v.validateur}, priorité {v.priorite_retenue}
              <div className="muted">{new Date(v.created_at).toLocaleString("fr-FR", { timeZone: "Africa/Brazzaville" })}{v.commentaire ? ` · « ${v.commentaire} »` : ""}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

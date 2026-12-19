"use client";
import { useActionState } from "react";
import { seConnecter } from "./actions";
export default function Formulaire({ suite }) {
  const [etat, action, enCours] = useActionState(seConnecter, null);
  return (
    <form action={action} className="login-form">
      <input type="hidden" name="suite" value={suite} />
      <label htmlFor="motdepasse" style={{ display: "block" }}>Mot de passe d'accès</label>
      <input id="motdepasse" name="motdepasse" type="password" autoComplete="current-password" required autoFocus />
      {etat?.erreur && <p className="login-err" role="alert">{etat.erreur}</p>}
      <button className="btn" type="submit" disabled={enCours}>{enCours ? <><span className="spin" />Vérification…</> : "Accéder à l'observatoire"}</button>
    </form>
  );
}

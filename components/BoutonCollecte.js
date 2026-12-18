"use client";
import { useActionState } from "react";
import { lancerCollecte } from "../app/(app)/sources/actions";

export default function BoutonCollecte() {
  const [etat, action, enCours] = useActionState(lancerCollecte, null);
  return (
    <form action={action} style={{ margin: "12px 0 18px" }}>
      <button className="btn" type="submit" disabled={enCours}>{enCours ? "Collecte en cours (1 à 3 minutes)…" : "Lancer une collecte maintenant"}</button>
      {etat?.ok && <p className="tag v-ok" style={{ display: "block", marginTop: 10, whiteSpace: "normal" }}>{etat.ok}</p>}
      {etat?.erreur && <p style={{ color: "var(--red, #b73e33)", marginTop: 10 }}>{etat.erreur}</p>}
    </form>
  );
}

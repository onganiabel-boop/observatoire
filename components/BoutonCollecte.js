"use client";
import { useActionState } from "react";
import { lancerCollecte } from "../app/(app)/sources/actions";
import Icone from "./Icones";

export default function BoutonCollecte() {
  const [etat, action, enCours] = useActionState(lancerCollecte, null);
  return (
    <form action={action}>
      <button className="btn" type="submit" disabled={enCours}>{enCours ? <><span className="spin" />Collecte en cours (1 à 3 min)…</> : <><Icone nom="eclair" taille={15} />Lancer une collecte</>}</button>
      {etat?.ok && <p className="notice ok" role="status">{etat.ok}</p>}
      {etat?.erreur && <p className="notice err" role="alert">{etat.erreur}</p>}
    </form>
  );
}

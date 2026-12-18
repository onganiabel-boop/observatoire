"use server";
import { revalidatePath } from "next/cache";
import { collecter } from "../../../lib/collecte";

export async function lancerCollecte() {
  try {
    const b = await collecter({ declencheur: "manuel" });
    revalidatePath("/", "layout");
    return { ok: `Collecte terminée : ${b.candidats} article(s) à examiner, ${b.analyses} analysé(s) par Claude, ${b.retenus} ajouté(s) à la file « À valider », ${b.ecartes} écarté(s) comme non pertinents${b.reportes ? `, ${b.reportes} reporté(s) au prochain passage` : ""}${b.erreurs ? `, ${b.erreurs} erreur(s)` : ""}.` };
  } catch (e) {
    return { erreur: "Collecte impossible : " + e.message };
  }
}

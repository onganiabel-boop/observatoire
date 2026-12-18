"use server";
import { revalidatePath } from "next/cache";
import { enregistrerValidation } from "../../../../lib/repo";
import { PRIORITES } from "../../../../lib/data";

export async function valider(_etat, form) {
  const id = String(form.get("id") || "");
  const decision = String(form.get("decision") || "");
  const niveau = Number(form.get("niveau"));
  const priorite = String(form.get("priorite") || "");
  const validateur = String(form.get("validateur") || "").trim();
  const commentaire = String(form.get("commentaire") || "").trim() || null;
  if (!id || !["valide", "corrige", "rejete"].includes(decision)) return { erreur: "Décision invalide." };
  if (![1, 2].includes(niveau)) return { erreur: "Niveau invalide." };
  if (!PRIORITES.includes(priorite)) return { erreur: "Priorité invalide." };
  if (validateur.length < 3) return { erreur: "Indiquez le nom du validateur." };
  if (decision !== "valide" && !commentaire) return { erreur: "Un commentaire est obligatoire pour une correction ou un rejet." };
  try {
    const workflow = await enregistrerValidation({ id, niveau, decision, priorite, commentaire, validateur });
    revalidatePath("/", "layout");
    return { ok: `Décision enregistrée (statut : ${workflow}).` };
  } catch (e) {
    return { erreur: "Enregistrement impossible : " + e.message };
  }
}

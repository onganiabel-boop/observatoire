"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_ACCES, DUREE_ACCES, empreinte, egal } from "../../lib/acces";

export async function seConnecter(_etat, form) {
  const attendu = process.env.ACCES_MOT_DE_PASSE;
  const saisi = String(form.get("motdepasse") || "");
  let suite = String(form.get("suite") || "/");
  if (!suite.startsWith("/") || suite.startsWith("//")) suite = "/";
  if (!attendu) redirect(suite);
  // Petit délai pour freiner les essais en série.
  await new Promise((r) => setTimeout(r, 600));
  if (!egal(saisi, attendu)) return { erreur: "Mot de passe incorrect." };
  (await cookies()).set(COOKIE_ACCES, await empreinte(attendu), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DUREE_ACCES,
  });
  redirect(suite);
}

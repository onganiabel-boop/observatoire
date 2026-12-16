// Déclenchement planifié (Vercel Cron) de la collecte. Protégé par CRON_SECRET.
import { collecter } from "../../../lib/collecte";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ erreur: "Non autorisé" }, { status: 401 });
  }
  try {
    return Response.json(await collecter({ declencheur: "cron" }));
  } catch (e) {
    console.error("[collecte] échec :", e.message);
    return Response.json({ erreur: e.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { COOKIE_ACCES, empreinte, egal } from "./lib/acces";

export async function proxy(request) {
  const motDePasse = process.env.ACCES_MOT_DE_PASSE;
  // Sans mot de passe configuré (développement local), l'accès reste ouvert.
  if (!motDePasse) return NextResponse.next();
  const jeton = request.cookies.get(COOKIE_ACCES)?.value;
  if (jeton && egal(jeton, await empreinte(motDePasse))) return NextResponse.next();
  const url = request.nextUrl.clone();
  const suite = request.nextUrl.pathname + request.nextUrl.search;
  url.pathname = "/connexion";
  url.search = suite && suite !== "/" ? `?suite=${encodeURIComponent(suite)}` : "";
  return NextResponse.redirect(url);
}

export const config = {
  // Tout est protégé sauf la page de connexion, la collecte planifiée (protégée par CRON_SECRET),
  // les fichiers techniques de Next.js et les icônes de l'application installable.
  matcher: ["/((?!connexion|api/collecte|_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|robots.txt).*)"],
};

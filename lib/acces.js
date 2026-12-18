// Contrôle d'accès par mot de passe partagé (variable chiffrée ACCES_MOT_DE_PASSE sur Vercel).
// Le cookie contient une empreinte HMAC du mot de passe : changer le mot de passe déconnecte tout le monde.
export const COOKIE_ACCES = "obs_acces";
export const DUREE_ACCES = 60 * 60 * 24 * 30; // 30 jours

export async function empreinte(motDePasse) {
  const enc = new TextEncoder();
  const cle = await crypto.subtle.importKey("raw", enc.encode(motDePasse), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cle, enc.encode("observatoire-arpce-acces-v1"));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function egal(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

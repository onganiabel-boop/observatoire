// Accès aux données : PostgreSQL (Neon) si DATABASE_URL est défini, sinon données statiques (développement local).
import { neon } from "@neondatabase/serverless";
import * as statique from "./data.js";

const url = process.env.DATABASE_URL;
const sql = url ? neon(url) : null;
export const modeBase = Boolean(sql);

const versInfo = (r, a) => ({
  id: r.id, titre: r.titre, domaine: r.domaine, sousTheme: r.sous_theme, pays: r.pays, acteurs: r.acteurs || [],
  datePublication: r.date_publication, datePublicationNote: r.date_publication_note,
  dateCollecte: r.date_collecte instanceof Date ? r.date_collecte.toISOString().slice(0, 10) : String(r.date_collecte).slice(0, 10),
  source: r.source_id, url: r.url, urlsComplementaires: r.urls_complementaires || [], priorite: r.priorite,
  prioriteIA: r.priorite_ia, verification: r.verification, workflow: r.workflow, resume: r.resume,
  impactCongo: r.impact_congo, referenceAConfirmer: r.reference_a_confirmer,
  faits: a?.faits || [], interpretations: a?.interpretations || [], hypotheses: a?.hypotheses || [],
});

export async function getSources() {
  if (!sql) return statique.sources;
  return await sql`SELECT id, nom, url, type, pays, fiabilite, specialisation, collecte_active, rss_url, derniere_collecte, dernier_statut FROM observatoire.sources ORDER BY nom`;
}

export async function getInformations() {
  if (!sql) return statique.informations;
  const rows = await sql`SELECT * FROM observatoire.informations ORDER BY date_publication DESC`;
  const an = await sql`SELECT DISTINCT ON (information_id) information_id, faits, interpretations, hypotheses
                       FROM observatoire.analyses ORDER BY information_id, created_at DESC`;
  const parId = Object.fromEntries(an.map((a) => [a.information_id, a]));
  return rows.map((r) => versInfo(r, parId[r.id]));
}

export async function getInformation(id) {
  if (!sql) return statique.infoById(id) || null;
  const [r] = await sql`SELECT * FROM observatoire.informations WHERE id = ${id}`;
  if (!r) return null;
  const [a] = await sql`SELECT faits, interpretations, hypotheses FROM observatoire.analyses
                        WHERE information_id = ${id} ORDER BY created_at DESC LIMIT 1`;
  return versInfo(r, a);
}

export async function getValidations(id) {
  if (!sql) return [];
  return await sql`SELECT niveau, decision, priorite_retenue, commentaire, validateur, created_at
                   FROM observatoire.validations WHERE information_id = ${id} ORDER BY created_at DESC`;
}

export async function getTextes() {
  if (!sql) return statique.textes.map((t) => ({ ...t }));
  const rows = await sql`SELECT * FROM observatoire.textes ORDER BY date_publication DESC`;
  return rows.map((t) => ({ ...t, datePublication: t.date_publication }));
}

export async function getIndicateurs() {
  if (!sql) return statique.indicateurs;
  const rows = await sql`SELECT libelle, valeur, periode, source_information_id FROM observatoire.indicateurs ORDER BY id`;
  return rows.map((x) => ({ ...x, source: x.source_information_id }));
}

export async function enregistrerValidation({ id, niveau, decision, priorite, commentaire, validateur }) {
  if (!sql) throw new Error("Base de données non configurée.");
  const workflow = decision === "rejete" ? "rejete" : niveau === 2 ? "valide_n2" : "valide_n1";
  await sql.transaction([
    sql`INSERT INTO observatoire.validations (information_id, niveau, decision, priorite_retenue, commentaire, validateur)
        VALUES (${id}, ${niveau}, ${decision}, ${priorite}, ${commentaire}, ${validateur})`,
    sql`UPDATE observatoire.informations SET workflow = ${workflow}, priorite = ${priorite}, updated_at = now() WHERE id = ${id}`,
    sql`INSERT INTO observatoire.journal_audit (acteur, action, objet, details)
        VALUES (${validateur}, ${"validation_" + decision}, ${id}, ${JSON.stringify({ niveau, priorite, commentaire })})`,
  ]);
  return workflow;
}

export async function getJournal(limit = 50) {
  if (!sql) return [];
  return await sql`SELECT acteur, action, objet, details, created_at FROM observatoire.journal_audit ORDER BY id DESC LIMIT ${limit}`;
}

export async function getDerniereCollecte() {
  if (!sql) return null;
  const [r] = await sql`SELECT details, created_at FROM observatoire.journal_audit WHERE action = 'collecte_automatique' ORDER BY id DESC LIMIT 1`;
  return r || null;
}

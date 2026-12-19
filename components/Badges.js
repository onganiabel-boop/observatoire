import { VERIFICATION, WORKFLOW, DOMAINES } from "../lib/data";
export function Prio({ p }) { return <span className={`badge p-${p}`}>{p}</span>; }
export function Verif({ v }) { return <span className={"tag " + (v === "multi_sources" ? "v-ok" : "")}>{VERIFICATION[v]}</span>; }
export function Flux({ w }) { return <span className={"tag " + (w?.startsWith("valide") ? "v-ok" : "")}>{WORKFLOW[w]}</span>; }
export function Dom({ d }) { return <span className={`tag d-${d}`}>{DOMAINES[d]}</span>; }
export const COULEURS_DOMAINE = { reglementaire: "#b73e33", technologique: "#1d5fd1", economique: "#5f8f3a", strategique: "#ea914d" };
export const COULEURS_PRIORITE = { CRITIQUE: "#b42318", "ÉLEVÉE": "#e07a2f", MOYENNE: "#1d5fd1", FAIBLE: "#9aa3ae" };

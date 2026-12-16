import { VERIFICATION, WORKFLOW, DOMAINES } from "../lib/data";
export function Prio({ p }) { return <span className={`badge p-${p}`}>{p}</span>; }
export function Verif({ v }) { return <span className={"tag " + (v === "multi_sources" ? "v-ok" : "")}>{VERIFICATION[v]}</span>; }
export function Flux({ w }) { return <span className="tag">{WORKFLOW[w]}</span>; }
export function Dom({ d }) { return <span className="tag">{DOMAINES[d]}</span>; }

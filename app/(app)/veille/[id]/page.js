import { notFound } from "next/navigation";
import { formatDate, DOMAINES, VERIFICATION, WORKFLOW } from "../../../../lib/data";
import { getInformation, getSources, getValidations } from "../../../../lib/repo";
import { Prio } from "../../../../components/Badges";
import ValidationBox from "../../../../components/ValidationBox";
export default async function Fiche({ params }) {
  const { id } = await params;
  const i = await getInformation(id);
  if (!i) notFound();
  const [sources, validations] = await Promise.all([getSources(), getValidations(id)]);
  const s = sources.find((x) => x.id === i.source) || { nom: i.source, fiabilite: "?" };
  return (
    <>
      <div className="row" style={{ marginBottom: 8 }}><Prio p={i.priorite} /><span className="tag">{DOMAINES[i.domaine]} · {i.sousTheme}</span></div>
      <h1>{i.titre}</h1>
      <p className="lead">{i.resume}</p>
      <div className="grid two">
        <div className="card">
          <h2>Traçabilité</h2>
          <div className="meta">
            <div>Source</div><div>{s.nom} (fiabilité {s.fiabilite})</div>
            <div>Lien</div><div><a href={i.url} target="_blank" rel="noreferrer">Document source</a>{(i.urlsComplementaires || []).map((u, k) => <span key={u}> · <a href={u} target="_blank" rel="noreferrer">source {k + 2}</a></span>)}</div>
            <div>Date de publication</div><div>{formatDate(i.datePublication)}{i.datePublicationNote && <div style={{ color: "var(--quiet)", fontSize: 12 }}>{i.datePublicationNote}</div>}</div>
            <div>Date de collecte</div><div>{formatDate(i.dateCollecte)}</div>
            <div>Pays / organisation</div><div>{i.pays}</div>
            <div>Acteurs concernés</div><div>{i.acteurs.join(", ")}</div>
            <div>Vérification</div><div>{VERIFICATION[i.verification]}</div>
            <div>Statut</div><div>{WORKFLOW[i.workflow]}</div>
            <div>Priorité proposée par l'IA</div><div>{i.prioriteIA}</div>
            <div>Document original</div><div className="na">Archivage automatique actif à partir de la phase 4</div>
          </div>
          {i.referenceAConfirmer && <p className="na" style={{ marginTop: 12 }}>{i.referenceAConfirmer}</p>}
        </div>
        <ValidationBox id={i.id} prioriteIA={i.prioriteIA} prioriteActuelle={i.priorite} workflow={i.workflow} reglementaire={i.domaine === "reglementaire"} validations={validations.map((v) => ({ ...v, created_at: new Date(v.created_at).toISOString() }))} />
      </div>
      <div className="ia">
        <strong>Analyse générée par IA</strong>
        <h3 style={{ fontSize: 14, margin: "12px 0 4px" }}>Faits rapportés par la source</h3>
        <ul>{i.faits.map((f) => <li key={f}>{f}</li>)}</ul>
        <h3 style={{ fontSize: 14, margin: "12px 0 4px" }}>Interprétations</h3>
        <ul>{i.interpretations.map((f) => <li key={f}>{f}</li>)}</ul>
        <h3 style={{ fontSize: 14, margin: "12px 0 4px" }}>Hypothèses</h3>
        {i.hypotheses.length ? <ul>{i.hypotheses.map((f) => <li key={f}>{f}</li>)}</ul> : <p className="empty">Aucune.</p>}
        <h3 style={{ fontSize: 14, margin: "12px 0 4px" }}>Impact sur le secteur congolais</h3>
        <p>{i.impactCongo}</p>
        <div className="warn">Analyse générée par IA, aide à la décision, non opposable. Ne constitue pas une interprétation juridique officielle de l'ARPCE.</div>
      </div>
    </>
  );
}

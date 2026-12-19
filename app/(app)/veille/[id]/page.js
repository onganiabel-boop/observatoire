import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, DOMAINES, VERIFICATION, WORKFLOW } from "../../../../lib/data";
import { getInformation, getSources, getValidations } from "../../../../lib/repo";
import { Prio, Dom, Verif, Flux } from "../../../../components/Badges";
import ValidationBox from "../../../../components/ValidationBox";
import Icone from "../../../../components/Icones";
export default async function Fiche({ params }) {
  const { id } = await params;
  const i = await getInformation(id);
  if (!i) notFound();
  const [sources, validations] = await Promise.all([getSources(), getValidations(id)]);
  const s = sources.find((x) => x.id === i.source) || { nom: i.source, fiabilite: "?" };
  return (
    <>
      <Link href="/veille" className="crumb"><Icone nom="retour" taille={15} />Centre de veille</Link>
      <div className={`fiche-h pc-${i.priorite}`}>
        <div className="row" style={{ gap: 6 }}><Prio p={i.priorite} /><Dom d={i.domaine} />{i.sousTheme && <span className="tag">{i.sousTheme}</span>}<Verif v={i.verification} /><Flux w={i.workflow} /></div>
        <h1>{i.titre}</h1>
        <p className="lead">{i.resume}</p>
        <div className="row small muted" style={{ marginTop: 14, gap: 16 }}>
          <span className="row" style={{ gap: 5 }}><Icone nom="sources" taille={14} />{s.nom}</span>
          <span className="row" style={{ gap: 5 }}><Icone nom="doc" taille={14} />Publié le {formatDate(i.datePublication)}</span>
          {i.pays && <span className="row" style={{ gap: 5 }}><Icone nom="globe" taille={14} />{i.pays}</span>}
          <a href={i.url} target="_blank" rel="noreferrer" className="row" style={{ gap: 5, fontWeight: 600 }}>Document source <Icone nom="externe" taille={13} /></a>
        </div>
      </div>
      <div className="fiche-g">
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="ia">
            <div className="ia-h"><span className="chip-ico"><Icone nom="ia" taille={16} /></span><div><h2>Analyse générée par IA</h2><div className="small muted">Aide à la décision, à valider par un agent de l'ARPCE</div></div></div>
            <div className="ia-g">
              <div className="ia-b" style={{ "--k": "var(--ok)" }}><h3>Faits rapportés</h3><ul>{i.faits.map((f) => <li key={f}>{f}</li>)}</ul>{!i.faits.length && <span className="muted">Aucun.</span>}</div>
              <div className="ia-b" style={{ "--k": "var(--mid)" }}><h3>Interprétations</h3><ul>{i.interpretations.map((f) => <li key={f}>{f}</li>)}</ul>{!i.interpretations.length && <span className="muted">Aucune.</span>}</div>
              <div className="ia-b full" style={{ "--k": "var(--brand)" }}><h3>Impact sur le secteur congolais</h3><p style={{ margin: 0 }}>{i.impactCongo || <span className="muted">Non renseigné.</span>}</p></div>
              <div className="ia-b" style={{ "--k": "var(--accent)", gridColumn: "1/-1" }}><h3>Hypothèses</h3>{i.hypotheses.length ? <ul>{i.hypotheses.map((f) => <li key={f}>{f}</li>)}</ul> : <span className="muted">Aucune.</span>}</div>
            </div>
            <div className="warn"><Icone nom="bouclier" taille={14} />Analyse générée par IA, non opposable. Elle ne constitue pas une interprétation juridique officielle de l'ARPCE.</div>
          </div>
          <div className="card">
            <div className="card-h"><div className="card-t"><span className="chip-ico b"><Icone nom="liste" taille={16} /></span><h2>Traçabilité</h2></div></div>
            <div className="meta">
              <div>Source</div><div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>{s.nom} <span className={`fiab fiab-${s.fiabilite}`} style={{ width: 22, height: 22, fontSize: 11, flexShrink: 0 }} title="Indice de fiabilité">{s.fiabilite}</span></div>
              <div>Liens</div><div><a href={i.url} target="_blank" rel="noreferrer">Document source</a>{(i.urlsComplementaires || []).map((u, k) => <span key={u}> · <a href={u} target="_blank" rel="noreferrer">source {k + 2}</a></span>)}</div>
              <div>Date de publication</div><div>{formatDate(i.datePublication)}{i.datePublicationNote && <div className="small muted">{i.datePublicationNote}</div>}</div>
              <div>Date de collecte</div><div>{formatDate(i.dateCollecte)}</div>
              <div>Pays / organisation</div><div>{i.pays || "—"}</div>
              <div>Acteurs concernés</div><div>{i.acteurs.length ? i.acteurs.join(", ") : "—"}</div>
              <div>Vérification</div><div>{VERIFICATION[i.verification]}</div>
              <div>Statut</div><div>{WORKFLOW[i.workflow]}</div>
              <div>Domaine</div><div>{DOMAINES[i.domaine]}</div>
              <div>Priorité proposée par l'IA</div><div>{i.prioriteIA ? <Prio p={i.prioriteIA} /> : "—"}</div>
            </div>
            {i.referenceAConfirmer && <p className="na" style={{ marginTop: 12 }}>{i.referenceAConfirmer}</p>}
          </div>
        </div>
        <ValidationBox id={i.id} prioriteIA={i.prioriteIA} prioriteActuelle={i.priorite} workflow={i.workflow} reglementaire={i.domaine === "reglementaire"} validations={validations.map((v) => ({ ...v, created_at: new Date(v.created_at).toISOString() }))} />
      </div>
    </>
  );
}

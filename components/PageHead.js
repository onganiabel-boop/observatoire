import Icone from "./Icones";
export default function PageHead({ eyebrow, ico, titre, lead, children }) {
  return (
    <div className="page-h">
      <div>
        {eyebrow && <div className="eyebrow">{ico && <Icone nom={ico} taille={14} />}{eyebrow}</div>}
        <h1>{titre}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children && <div className="row noprint">{children}</div>}
    </div>
  );
}

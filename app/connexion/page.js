import Formulaire from "./Formulaire";
import Icone from "../../components/Icones";
export const metadata = { title: "Connexion · Observatoire de veille ARPCE" };
export default async function Connexion({ searchParams }) {
  const { suite } = await searchParams;
  return (
    <div className="login">
      <div className="login-art">
        <div className="orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="row" style={{ gap: 14, alignItems: "flex-start" }}>
          <span className="logobox" role="img" aria-label="Logo de l'ARPCE" />
          <div style={{ paddingTop: 18 }}><div className="brand-t">ARPCE</div><div className="brand-s">République du Congo</div></div>
        </div>
        <div>
          <h2>Observatoire de veille stratégique</h2>
          <p>Réglementation, technologies et marché des communications électroniques, au Congo, dans la CEMAC et à l'international.</p>
          <div className="login-feat">
            <div><Icone nom="radar" />Collecte quotidienne de sources institutionnelles et spécialisées</div>
            <div><Icone nom="ia" />Analyse assistée par IA, distinguant faits, interprétations et hypothèses</div>
            <div><Icone nom="bouclier" />Validation humaine systématique et journal d'audit inaltérable</div>
          </div>
        </div>
        <div className="small" style={{ color: "#fde1dc" }}>Diffusion interne · Autorité de Régulation des Postes et des Communications Électroniques</div>
      </div>
      <div className="login-side">
        <div className="login-box">
          <div className="flag" />
          <div className="login-in">
            <span className="chip-ico" style={{ width: 44, height: 44, borderRadius: 12 }}><Icone nom="cadenas" taille={20} /></span>
            <h1>Connexion</h1>
            <p className="lead" style={{ margin: 0 }}>Accès réservé aux agents de l'ARPCE. Saisissez le mot de passe qui vous a été communiqué.</p>
            <Formulaire suite={typeof suite === "string" ? suite : "/"} />
          </div>
        </div>
      </div>
    </div>
  );
}

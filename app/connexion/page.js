import Formulaire from "./Formulaire";
export const metadata = { title: "Connexion · Observatoire de veille ARPCE" };
export default async function Connexion({ searchParams }) {
  const { suite } = await searchParams;
  return (
    <div className="login">
      <div className="login-box">
        <div className="flag" />
        <div className="login-in">
          <img src="/icon-192.png" alt="" width="56" height="56" />
          <h1>Observatoire de veille stratégique</h1>
          <p className="lead">Accès réservé aux agents de l'ARPCE. Saisissez le mot de passe qui vous a été communiqué.</p>
          <Formulaire suite={typeof suite === "string" ? suite : "/"} />
        </div>
      </div>
    </div>
  );
}

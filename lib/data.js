// Données du prototype : uniquement des informations réelles, collectées manuellement
// le 16/12/2026 depuis les sources citées. Aucune donnée inventée.
// Les analyses marquées "IA" ont été rédigées par une IA et n'ont PAS été validées par l'ARPCE.

export const DATE_COLLECTE = "2026-12-16";

export const DOMAINES = {
  reglementaire: "Réglementaire",
  technologique: "Technologique",
  economique: "Économique",
  strategique: "Stratégique",
};

export const PRIORITES = ["CRITIQUE", "ÉLEVÉE", "MOYENNE", "FAIBLE"];

export const VERIFICATION = {
  non_verifie: "Non vérifié",
  une_source: "Confirmé par une source",
  multi_sources: "Confirmé par plusieurs sources",
  contredit: "Contredit",
};

export const WORKFLOW = {
  a_valider: "En attente de validation",
  valide_n1: "Validé (analyste)",
  valide_n2: "Validé (juriste)",
  rejete: "Rejeté",
};

export const sources = [
  { id: "sgg", nom: "Secrétariat général du Gouvernement (Journal officiel)", url: "https://www.sgg.cg", type: "Journal officiel", pays: "Congo", fiabilite: "A" },
  { id: "liziba", nom: "Liziba (portail de textes juridiques)", url: "https://liziba.cg", type: "Base juridique", pays: "Congo", fiabilite: "B" },
  { id: "depeches", nom: "Les Dépêches de Brazzaville (via AllAfrica)", url: "https://fr.allafrica.com", rss_candidats: ["https://fr.allafrica.com/tools/headlines/rdf/congo_brazzaville/headlines.rdf"], type: "Presse", pays: "Congo", fiabilite: "B" },
  { id: "osiris", nom: "OSIRIS (Observatoire sur les systèmes d'information, Sénégal)", url: "https://osiris.sn", rss_candidats: ["https://www.osiris.sn/spip.php?page=backend"], type: "Presse spécialisée", pays: "Sénégal", fiabilite: "B" },
  { id: "devtel", nom: "Developing Telecoms", url: "https://developingtelecoms.com", type: "Presse spécialisée", pays: "International", fiabilite: "B" },
  { id: "gsma", nom: "GSMA", url: "https://www.gsma.com", type: "Organisation internationale", pays: "International", fiabilite: "A" },
  // Sources ajoutées le 16/12/2026 à la demande de l'ARPCE (presse spécialisée)
  { id: "ecofin", nom: "Agence Ecofin", url: "https://www.agenceecofin.com", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Économie, télécoms, infrastructures et investissements africains" },
  { id: "awc", nom: "African Wireless Communications", url: "https://www.africanwirelesscomms.com", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Fibre optique, 5G, opérateurs, câbles sous-marins, satellites, datacenters et tours télécoms" },
  { id: "telecomreview", nom: "Telecom Review Africa", url: "https://www.telecomreviewafrica.com", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Régulation, opérateurs, équipements, connectivité et infrastructures wholesale" },
  { id: "itweb", nom: "ITWeb Africa", url: "https://itweb.africa", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Technologies, télécommunications et transformation numérique africaine" },
  { id: "techcabal", nom: "TechCabal", url: "https://techcabal.com", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Économie numérique, startups, fintech et investissements technologiques" },
  { id: "disrupt", nom: "Disrupt Africa", url: "https://disrupt-africa.com", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Innovation, startups, financement et nouveaux modèles économiques" },
  { id: "bi-africa", nom: "Business Insider Africa", url: "https://africa.businessinsider.com", type: "Presse économique", pays: "International", fiabilite: "B", specialisation: "Stratégies économiques, entreprises et investissements" },
  { id: "connecting", nom: "Connecting Africa", url: "https://www.connectingafrica.com", type: "Presse spécialisée", pays: "International", fiabilite: "B", specialisation: "Connectivité, haut débit, satellites et infrastructures télécoms" },
];

export const informations = [
  {
    id: "qos-mise-en-demeure-2026",
    titre: "Qualité de service mobile : l'ARPCE met en demeure MTN Congo et Airtel Congo",
    domaine: "reglementaire",
    sousTheme: "Qualité de service",
    pays: "Congo",
    acteurs: ["ARPCE", "MTN Congo", "Airtel Congo", "Congo Telecom"],
    datePublication: "2026-04-09",
    dateCollecte: DATE_COLLECTE,
    source: "depeches",
    url: "https://fr.allafrica.com/stories/202604090589.html",
    priorite: "ÉLEVÉE",
    prioriteIA: "ÉLEVÉE",
    verification: "une_source",
    workflow: "a_valider",
    resume:
      "Après une campagne de mesure de la qualité de service conduite du 6 au 23 février 2026 dans vingt localités, l'ARPCE a notifié le 8 avril 2026 une mise en demeure à MTN Congo et Airtel Congo, avec un délai de six mois jusqu'à la prochaine campagne d'évaluation.",
    faits: [
      "Campagne de mesure QoS du 6 au 23 février 2026 dans vingt localités.",
      "Mise en demeure notifiée le 8 avril 2026 à MTN Congo et Airtel Congo.",
      "Délai de six mois, jusqu'à la prochaine campagne d'évaluation.",
      "Airtel impute une partie de ses mauvaises performances dans le nord aux interruptions de la fibre de Congo Telecom.",
    ],
    interpretations: [
      "La prochaine campagne de mesure (vers octobre 2026) conditionne d'éventuelles sanctions : son résultat doit être suivi.",
      "La dépendance des opérateurs mobiles au backbone de Congo Telecom pèse sur la QoS au nord du pays.",
    ],
    hypotheses: [
      "Les interruptions du backbone national pourraient justifier un examen des obligations de disponibilité de l'opérateur d'infrastructure.",
    ],
    impactCongo:
      "Impact direct : décision du régulateur national, opposable aux deux principaux opérateurs mobiles.",
  },
  {
    id: "2africa-mtn-2026",
    titre: "Mise en service du câble sous-marin 2Africa à Pointe-Noire par MTN Congo",
    domaine: "technologique",
    sousTheme: "Câbles sous-marins",
    pays: "Congo",
    acteurs: ["MTN Congo", "Consortium 2Africa"],
    datePublication: "2026-02-16",
    dateCollecte: DATE_COLLECTE,
    source: "osiris",
    url: "https://osiris.sn/le-congo-renforce-sa-connectivite-avec-la-mise-en-service-de-son-2e-cable-sous.html",
    urlsComplementaires: [
      "https://developingtelecoms.com/telecom-business/operator-news/19785-mtn-congo-taps-2africa-cable-to-strengthen-network-resilience.html.md",
    ],
    priorite: "ÉLEVÉE",
    prioriteIA: "ÉLEVÉE",
    verification: "multi_sources",
    workflow: "a_valider",
    resume:
      "MTN Congo a annoncé le 13 février 2026 la mise en service du câble 2Africa, raccordé à Pointe-Noire, après plusieurs semaines de pannes du câble WACS, unique liaison internationale du pays depuis 2012.",
    faits: [
      "Annonce de MTN Congo le 13 février 2026.",
      "Atterrissement à Pointe-Noire, liaison directe vers Londres et deux routes de secours via l'Afrique du Sud et le Nigeria.",
      "WACS était l'unique liaison sous-marine internationale du Congo depuis 2012.",
    ],
    interpretations: [
      "Le Congo dispose désormais de deux câbles sous-marins, ce qui réduit le risque d'isolement international en cas de coupure.",
    ],
    hypotheses: [
      "Les conditions d'accès des autres opérateurs et FAI à la capacité 2Africa (accès ouvert, tarifs) pourraient devenir un sujet de régulation.",
    ],
    impactCongo:
      "Résilience de la connectivité internationale ; enjeu d'accès non discriminatoire à la station d'atterrissement.",
  },
  {
    id: "cemac-free-roaming-2026",
    titre: "CEMAC : mises en demeure recommandées contre les opérateurs en retard sur la suppression du roaming",
    domaine: "reglementaire",
    sousTheme: "Itinérance communautaire",
    pays: "CEMAC",
    acteurs: ["Conseil des ministres de l'UEAC", "Commission de la CEMAC", "Régulateurs nationaux", "Opérateurs mobiles"],
    datePublication: "2026-06-16",
    dateCollecte: DATE_COLLECTE,
    source: "osiris",
    url: "https://osiris.sn/cemac-les-operateurs-recalcitrants-au-free-roaming-menaces-de-mise-en-demeure.html",
    priorite: "ÉLEVÉE",
    prioriteIA: "ÉLEVÉE",
    verification: "une_source",
    workflow: "a_valider",
    resume:
      "Le 13 juin 2026, lors de la 45e session du Conseil des ministres de l'UEAC à Brazzaville, les États ont recommandé aux autorités nationales de mettre en demeure les opérateurs et régulateurs qui retardent la suppression des frais d'itinérance prévue par le règlement communautaire d'août 2020.",
    faits: [
      "45e session du Conseil des ministres de l'UEAC, Brazzaville, 13 juin 2026.",
      "Règlement communautaire sur l'itinérance adopté en août 2020.",
      "Le délai de trois mois fixé en mars 2025 à Bangui n'a pas été respecté.",
      "La Commission de la CEMAC doit élaborer un mécanisme de sanctions.",
    ],
    interpretations: [
      "L'ARPCE pourrait être appelée à adresser des mises en demeure aux opérateurs congolais.",
    ],
    hypotheses: [
      "Le mécanisme de sanctions communautaire pourrait viser aussi les régulateurs nationaux.",
    ],
    impactCongo:
      "Obligation communautaire applicable au Congo ; action attendue de l'ARPCE.",
    referenceAConfirmer: "Numéro exact du règlement CEMAC d'août 2020 sur l'itinérance : à confirmer.",
  },
  {
    id: "gsma-congo-2026",
    titre: "GSMA : « La transformation numérique de l'économie en République du Congo »",
    domaine: "economique",
    sousTheme: "Indicateurs de marché",
    pays: "Congo",
    acteurs: ["GSMA", "Opérateurs mobiles", "Gouvernement"],
    datePublication: "2026-06",
    datePublicationNote: "Date exacte non indiquée dans le document ; mois déduit de l'URL de publication.",
    dateCollecte: DATE_COLLECTE,
    source: "gsma",
    url: "https://www.gsma.com/about-us/regions/africa/wp-content/uploads/2026/06/GSMA-Digital-Economy-CongoB_-french-final-pdf.pdf",
    priorite: "MOYENNE",
    prioriteIA: "MOYENNE",
    verification: "une_source",
    workflow: "a_valider",
    resume:
      "Rapport de la GSMA sur l'économie numérique au Congo : pénétration de l'internet mobile de 58,0 % en 2025, 89 % de la population couverte par le haut débit mobile, contribution du secteur estimée à 7,2 % du PIB en 2024.",
    faits: [
      "Pénétration de l'internet mobile : 58,0 % en 2025 (54,5 % en 2020), sur la base des cartes SIM actives.",
      "Utilisateurs mobiles uniques : environ 2,28 millions en 2025, soit 35 % de la population.",
      "Couverture haut débit mobile : 89 % de la population en 2025 (moyenne régionale : 86 %).",
      "Contribution totale du secteur des télécommunications : 7,2 % du PIB en 2024 (estimation).",
    ],
    interpretations: [
      "L'écart entre la pénétration par cartes SIM (environ 100 %) et les abonnés uniques (35 %) rappelle que les deux indicateurs ne sont pas comparables.",
    ],
    hypotheses: [],
    impactCongo: "Données de référence utiles pour l'Observatoire du marché (V2), à rapprocher des données ARPCE.",
  },
];

export const textes = [
  {
    id: "loi-9-2009",
    reference: "Loi n° 9-2009 du 25 novembre 2009",
    intitule: "Portant réglementation du secteur des communications électroniques",
    type: "Loi",
    organisation: "République du Congo",
    datePublication: "2009-11-25",
    statut: "En vigueur (modifications éventuelles à vérifier)",
    theme: "Cadre général",
    url: "https://liziba.cg/wp-content/uploads/2023/09/Loi_numero_9-2009_du_25_novembre_2009_portant_reglementation_du_secteur_des_communications_electroniques_2.pdf",
    verification: "Repéré",
  },
  {
    id: "loi-11-2009",
    reference: "Loi n° 11-2009",
    intitule: "Portant création de l'Agence de régulation des postes et des communications électroniques",
    type: "Loi",
    organisation: "République du Congo",
    datePublication: "2009-11-25",
    statut: "En vigueur (modifications éventuelles à vérifier)",
    theme: "Institution de régulation",
    url: "https://www.sgg.cg/textes-officiels/lois/2009/congo-loi-2009-11.pdf",
    verification: "Repéré (date à confirmer)",
  },
  {
    id: "loi-26-2020",
    reference: "Loi n° 26-2020",
    intitule: "Relative à la cybersécurité",
    type: "Loi",
    organisation: "République du Congo",
    datePublication: "2020",
    statut: "En vigueur",
    theme: "Cybersécurité",
    url: "https://liziba.cg/wp-content/uploads/2023/05/Loi-n°-26-2020-relative-a-la-cybersecurite.pdf",
    verification: "Repéré (date exacte à confirmer)",
  },
  {
    id: "reglement-cemac-roaming",
    reference: "Règlement CEMAC sur l'itinérance (août 2020)",
    intitule: "Suppression des frais d'itinérance dans la zone CEMAC",
    type: "Règlement communautaire",
    organisation: "CEMAC",
    datePublication: "2020-08",
    statut: "En vigueur, application incomplète",
    theme: "Itinérance",
    url: "https://osiris.sn/cemac-les-operateurs-recalcitrants-au-free-roaming-menaces-de-mise-en-demeure.html",
    verification: "À confirmer (numéro du règlement)",
  },
];

export const indicateurs = [
  { libelle: "Pénétration de l'internet mobile", valeur: "58,0 %", periode: "2025", source: "gsma-congo-2026" },
  { libelle: "Pénétration de l'internet mobile", valeur: "54,5 %", periode: "2020", source: "gsma-congo-2026" },
  { libelle: "Utilisateurs mobiles uniques", valeur: "≈ 2,28 millions (35 % de la population)", periode: "2025", source: "gsma-congo-2026" },
  { libelle: "Population couverte par le haut débit mobile", valeur: "89 %", periode: "2025", source: "gsma-congo-2026" },
  { libelle: "Contribution du secteur au PIB", valeur: "7,2 % (estimation)", periode: "2024", source: "gsma-congo-2026" },
  { libelle: "Abonnés par opérateur", valeur: null, periode: "—", source: null },
  { libelle: "Revenus du secteur (F CFA)", valeur: null, periode: "—", source: null },
];

export function sourceById(id) {
  return sources.find((s) => s.id === id);
}

export function infoById(id) {
  return informations.find((i) => i.id === id);
}

export function formatDate(d) {
  if (!d) return "—";
  const mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const [y, m, j] = d.split("-");
  if (!m) return y;
  if (!j) return `${mois[Number(m) - 1]} ${y}`;
  return `${Number(j)} ${mois[Number(m) - 1]} ${y}`;
}

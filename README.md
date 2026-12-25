# Observatoire de veille stratégique ARPCE

Mini-observatoire de veille réglementaire, technologique et économique du secteur des communications électroniques en République du Congo.

## État

- Phase 2 : prototype cliquable (7 écrans), données réelles limitées et sourcées (`lib/data.js`).
- Phase 3 (en cours) : base PostgreSQL (Neon), collecte automatique, analyse IA sous validation humaine.

## Développement

```bash
npm install
npm run dev
```

Secrets (jamais dans le code) : `ANTHROPIC_API_KEY`, `DATABASE_URL`, `CRON_SECRET`, `ACCES_MOT_DE_PASSE` (mot de passe partagé d'accès à l'application ; sans lui, l'accès reste ouvert en local), `FIRECRAWL_API_KEY` (facultatif : lecture par Firecrawl des sites sans flux RSS, par exemple l'ARPCE, l'ANSSI Congo, l'ARCEP Gabon ou l'ART Cameroun), configurés comme variables chiffrées dans Vercel.

## Règles de fiabilité

Chaque information porte sa source, son URL, sa date de publication et sa date de collecte. Aucune donnée n'est inventée ; les synthèses IA sont une aide à la décision non opposable et passent par une validation humaine.

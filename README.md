# Writea

Atelier d'écriture en ligne pour les auteurs francophones : écrire son œuvre chapitre par chapitre, la faire relire par lien et l'exporter en EPUB.

## Fonctionnalités

- **Bibliothèque** : la dernière phrase écrite, un bouton pour reprendre le chapitre, et la tranche du livre, une bande où chaque chapitre a une largeur proportionnelle à sa longueur.
- **Éditeur Markdown** (CodeMirror 6), typographie soignée, mode focus (`⌘⇧F`), défilement « machine à écrire », raccourcis `⌘B` / `⌘I`.
- **Typographie française automatique** : un `-` en début de ligne devient un tiret de dialogue `—`, un ` - ` entre deux espaces devient une incise ` — `, et les guillemets `"…"` ou `“…”` deviennent `« … »` avec espaces insécables. Les traits d'union (« peut-être ») sont préservés. Les règles s'appliquent à la frappe, au collage, à la relecture et à l'export.
- **Synonymes en contexte** : placez le curseur sur un mot puis `⌘⇧S`. Une IA (Workers AI, modèle Mistral Small 3.1) lit la phrase et propose des synonymes déjà conjugués et accordés, regroupés par nuance, avec leur registre. Le dictionnaire des synonymes complète les suggestions et prend le relais hors ligne, en cas d'indisponibilité ou au-delà de 200 recherches IA par jour et par personne. Les résultats s'affichent dans la marge du texte ; un clic remplace le mot en conservant la majuscule.
- **Sauvegarde automatique** dans le cloud, compteur de mots, objectif par chapitre et mots écrits pendant la session.
- **Versions** : figez un chapitre, restaurez une version sans rien perdre (l'état courant est conservé automatiquement).
- **Relecture par lien** : partagez une version figée ; le relecteur, sans compte, surligne un passage et laisse un commentaire. L'auteur traite les retours dans la marge de l'éditeur et peut révoquer le lien. Les passages commentés sont surlignés dans l'éditeur : un clic sur le surlignage ouvre le commentaire, un clic sur la citation d'un commentaire ramène au passage.
- **Export EPUB 3** de l'œuvre complète (page de titre, table des matières, un fichier par chapitre).
- Mode clair / sombre / système, interface entièrement en français.
- **Application installable (PWA)** : icône sur l'écran d'accueil, ouverture en plein écran, notification des nouvelles versions.
- **Hors ligne** : l'interface, la bibliothèque et les chapitres déjà ouverts restent disponibles sans réseau. Ce qui est écrit hors ligne est gardé sur l'appareil puis synchronisé au retour du réseau ; si le chapitre a été modifié ailleurs entre-temps, le texte du serveur est d'abord sauvegardé dans une version.

## Architecture

```
apps/api       API Hono sur Cloudflare Workers, D1 + Drizzle ORM, Better Auth
apps/web       SPA React (Vite) + shadcn/ui, design « Serre » décrit dans `DESIGN.md` (thèmes clair et sombre, polices Gloock, Source Serif 4 et Schibsted Grotesk), icônes Lucide, hébergée sur Vercel
packages/shared  Typographie, comptage de mots, rendu Markdown et schémas zod partagés
```

Le front appelle l'API sur `/api/*`. Sur Vercel, ces requêtes sont réécrites vers le Worker (`apps/web/vercel.json`), ce qui garde le front et l'API sur la même origine : les cookies de session restent de première partie et aucun CORS n'est nécessaire. En local, le proxy Vite joue ce rôle.

Les types de l'API sont partagés avec le front via le client RPC de Hono (`hc<AppType>`), sans génération de code.

## Développement local

Prérequis : Node 22+ et pnpm 11.

```bash
pnpm install
```

```bash
cp apps/api/.dev.vars.example apps/api/.dev.vars
```

Renseignez ensuite `BETTER_AUTH_SECRET` (au moins 32 caractères aléatoires, par exemple `openssl rand -base64 32`). `APP_URL` y reste à `http://localhost:5173` : il remplace en local l'URL de production définie dans `wrangler.jsonc`.

Les synonymes en contexte appellent Workers AI même en local : le binding `AI` s'exécute sur le compte Cloudflare connecté (`wrangler login`) et consomme son quota gratuit (10 000 neurones par jour, soit quelques centaines de recherches). Le modèle et la limite quotidienne se règlent dans `apps/api/wrangler.jsonc` (`SYNONYM_MODEL`, `SYNONYM_DAILY_LIMIT`). Pour comparer les modèles candidats sur des phrases types :

```bash
CLOUDFLARE_ACCOUNT_ID=<id du compte> CLOUDFLARE_API_TOKEN=$(pnpm --filter @writea/api exec wrangler auth token) pnpm --filter @writea/api synonyms:compare
```

```bash
pnpm --filter @writea/api db:migrate:local
```

```bash
pnpm --filter @writea/api thesaurus:import:local
```

```bash
pnpm dev
```

L'application est servie sur http://localhost:5173 et l'API sur http://localhost:8787.

Le service worker n'est actif qu'en production. Pour tester l'installation et le mode hors ligne en local, servez le build de production à côté de l'API :

```bash
pnpm preview
```

Les icônes PWA sont générées depuis `apps/web/public/logo.svg` :

```bash
pnpm --filter @writea/web pwa:assets
```

## Qualité

```bash
pnpm typecheck
```

```bash
pnpm lint
```

```bash
pnpm test
```

Les tests de l'API s'exécutent dans le runtime Workers (`@cloudflare/vitest-pool-workers`) avec une base D1 migrée. TypeScript est en mode strict et Biome interdit `any`.

## Déploiement

### API (Cloudflare Workers)

1. Créez la base : `pnpm --filter @writea/api exec wrangler d1 create writea`, puis reportez le `database_id` dans `apps/api/wrangler.jsonc`.
2. Remplacez `APP_URL` dans `wrangler.jsonc` par l'URL publique du front (par exemple `https://writea.vercel.app`).
3. Définissez le secret : `pnpm --filter @writea/api exec wrangler secret put BETTER_AUTH_SECRET`.
4. Appliquez les migrations : `pnpm --filter @writea/api db:migrate:remote` (la migration `0001_ai_usage` ajoute la table du quota des synonymes IA ; elle ne modifie aucune table existante).
5. Importez le thésaurus : `pnpm --filter @writea/api thesaurus:import:remote`.
6. Déployez : `pnpm --filter @writea/api run deploy`.

### Front (Vercel)

1. Importez le dépôt dans Vercel avec `apps/web` comme *Root Directory* (le monorepo pnpm est détecté automatiquement).
2. Dans `apps/web/vercel.json`, remplacez `https://writea-api.example.workers.dev` par l'URL de votre Worker.
3. Déployez.

## Migrations

Le schéma est défini dans `apps/api/src/db/schema.ts`. Après modification :

```bash
pnpm --filter @writea/api db:generate
```

Attention : D1 applique toujours les clés étrangères. Une migration qui reconstruit une table (`DROP TABLE` puis recréation, générée par Drizzle pour certains changements SQLite) déclenche les suppressions en cascade sur les tables liées. Relisez chaque migration générée avant de l'appliquer en production.

## Crédits

Le dictionnaire des synonymes provient du thésaurus français myThes de Frédéric Labbé (projet Dicollecte / Grammalecte), distribué par LibreOffice sous licence LGPL 2.1 ou ultérieure. Il est téléchargé au moment de l'import et n'est pas versionné dans ce dépôt.

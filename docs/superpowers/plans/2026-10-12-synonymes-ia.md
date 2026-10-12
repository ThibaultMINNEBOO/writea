# Synonymes en contexte par IA — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Proposer, pour le mot sous le curseur, des synonymes adaptés à la phrase, accordés et classés par nuance, via Workers AI, avec le thésaurus D1 en secours.

**Architecture:** Nouvelle route `POST /api/synonyms` qui appelle un modèle Workers AI (prompt + analyse pures et testées, appel isolé dans `ai-runner.ts`), contrôle un quota quotidien en D1 et retombe sur le thésaurus (extrait en service réutilisable). Côté web, l'éditeur envoie le mot et son contexte ; le panneau affiche « Dans ce contexte » puis « Dictionnaire ».

**Tech Stack:** Hono, Drizzle/D1, Workers AI (`env.AI`), zod 4, React 19 + TanStack Query, CodeMirror 6, Vitest (`@cloudflare/vitest-pool-workers` côté API).

**Spec:** `docs/superpowers/specs/2026-10-12-synonymes-ia-design.md`

## Global Constraints

- TypeScript strict, aucun `any` (Biome `noExplicitAny`), commentaires rares ; code et UI en français, identifiants en anglais.
- Modèles candidats : `@cf/openai/gpt-oss-120b`, `@cf/openai/gpt-oss-20b`, `@cf/mistralai/mistral-small-3.1-24b-instruct`.
- Requête : `word` 1–60 caractères, `context` 0–600 caractères.
- Sortie : au plus 4 groupes, 2 à 6 suggestions par groupe ; `register` ∈ `courant | soutenu | familier | littéraire | null`.
- Délai maximal de l'appel IA : 8 000 ms ; `temperature: 0.3`.
- Quota : `SYNONYM_DAILY_LIMIT = 200` appels IA par utilisateur et par jour UTC.
- `fallbackReason` ∈ `quota | unavailable | invalid`.
- Migration D1 strictement additive (`CREATE TABLE` uniquement) : la base de production est en service.
- Les tests n'appellent jamais Workers AI (`remoteBindings: false`, module `ai-runner` simulé).
- Un commit par tâche, message Conventional Commits en français, terminé par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Hors ligne avec le panneau ouvert** : le `POST` échoue faute de réseau ; on attend le dictionnaire en cache (requête `GET /api/thesaurus`), pas une erreur. Test : Task 7, `bascule sur le dictionnaire quand la recherche IA échoue hors ligne`.
2. **Mot avec apostrophe ou ponctuation collée** (« l'ombre », « regarda, ») : le mot envoyé doit être « ombre » / « regarda », sans la ponctuation. Test : Task 6, `extrait le mot sans apostrophe élidée ni ponctuation`.
3. **Paragraphe très long** : le contexte (600 caractères max) doit rester centré sur le mot, sinon l'IA ne voit pas la phrase. Test : Task 6, `tronque le contexte autour du mot`.
4. **L'IA renvoie le mot d'origine ou des doublons à la casse près** (« Regarda », « regarda ») : ils doivent disparaître. Test : Task 2, `filtre le mot d'origine et les doublons sans tenir compte de la casse`.
5. **Réponse IA enveloppée** (bloc ```json, texte autour, format `{ response }` ou `{ choices }`) : elle doit être lue, pas rejetée. Test : Task 2, `lit les formats de sortie des modèles Workers AI`.

---

### Task 1: Service thésaurus réutilisable

**Files:**
- Create: `apps/api/src/services/thesaurus.ts`
- Modify: `apps/api/src/routes/thesaurus.ts` (la route délègue au service)
- Test: `apps/api/test/thesaurus.test.ts`

**Interfaces:**
- Produces: `type ThesaurusEntry = { word: string; meanings: { id: number; partOfSpeech: string | null; synonyms: string[] }[] }` et `lookupThesaurus(db: Database, word: string): Promise<ThesaurusEntry[]>` (logique actuelle : clé normalisée + singulier, tri exact d'abord, `limit(50)`).

- [ ] **Step 1: Write the failing test** — insère deux lignes dans `thesaurus` via `env.DB` puis :

```ts
it("trouve un mot par sa forme normalisée et son singulier", async () => {
  const entries = await lookupThesaurus(createDb(env.DB), "Maisons");
  expect(entries.map((e) => e.word)).toEqual(["maison"]);
});
it("renvoie une liste vide pour un mot inconnu", async () => {
  expect(await lookupThesaurus(createDb(env.DB), "zzz")).toEqual([]);
});
```

- [ ] **Step 2: Run** `pnpm --filter @writea/api test -- thesaurus` — Expected: FAIL (`lookupThesaurus` introuvable).
- [ ] **Step 3: Implement** `lookupThesaurus` en déplaçant le corps de la route ; la route garde `Cache-Control` et la forme `{ query, entries }`.
- [ ] **Step 4: Run** `pnpm --filter @writea/api test` — Expected: PASS, suite existante comprise.
- [ ] **Step 5: Commit** `refactor(thesaurus): extraire la recherche en service`.

### Task 2: Service IA pur (prompt, schéma, analyse)

**Files:**
- Create: `apps/api/src/services/synonym-ai.ts`
- Test: `apps/api/test/synonym-ai.test.ts`

**Interfaces:**
- Produces:
  - `type Register = "courant" | "soutenu" | "familier" | "littéraire"`
  - `type SynonymGroup = { label: string; suggestions: { text: string; register: Register | null }[] }`
  - `type AiSynonyms = { lemma: string | null; sense: string | null; groups: SynonymGroup[] }`
  - `buildSynonymMessages(input: { word: string; context: string }): { role: "system" | "user"; content: string }[]`
  - `SYNONYM_JSON_SCHEMA` (JSON Schema de `AiSynonyms`, passé en `response_format` / `guided_json`)
  - `extractModelText(output: unknown): string | null` — accepte une chaîne, `{ response: string | object }`, `{ choices: [{ message: { content } }] }`
  - `parseSynonymResponse(output: unknown, word: string): AiSynonyms | null`

- [ ] **Step 1: Write the failing tests**

```ts
it("lit les formats de sortie des modèles Workers AI", () => {
  const json = { lemma: "regarder", sense: "porter les yeux", groups: [{ label: "regard rapide", suggestions: [{ text: "jeta un coup d'œil", register: "courant" }, { text: "lorgna", register: "familier" }] }] };
  for (const output of [JSON.stringify(json), { response: json }, { response: "```json\n" + JSON.stringify(json) + "\n```" }, { choices: [{ message: { content: `Voici : ${JSON.stringify(json)}` } }] }])
    expect(parseSynonymResponse(output, "regarda")?.lemma).toBe("regarder");
});
it("filtre le mot d'origine et les doublons sans tenir compte de la casse", () => {
  const output = { response: { lemma: null, sense: null, groups: [{ label: "a", suggestions: [{ text: "Regarda", register: null }, { text: "contempla", register: null }, { text: "Contempla", register: null }] }] } };
  expect(parseSynonymResponse(output, "regarda")?.groups[0]?.suggestions.map((s) => s.text)).toEqual(["contempla"]);
});
it("plafonne à 4 groupes de 6 suggestions et supprime les groupes vides", () => { /* 6 groupes de 8 → 4 × 6 ; un groupe ne contenant que le mot d'origine disparaît */ });
it("ramène un registre inconnu à null", () => { /* register: "poétique" → null */ });
it("renvoie null pour une sortie invalide ou sans suggestion", () => {
  expect(parseSynonymResponse("pas du json", "x")).toBeNull();
  expect(parseSynonymResponse({ response: { groups: [] } }, "x")).toBeNull();
});
it("construit un prompt français contenant le mot et sa phrase", () => {
  const [system, user] = buildSynonymMessages({ word: "regarda", context: "Elle regarda la mer." });
  expect(system?.role).toBe("system");
  expect(user?.content).toContain("« regarda »");
  expect(user?.content).toContain("Elle regarda la mer.");
});
```

- [ ] **Step 2: Run** `pnpm --filter @writea/api test -- synonym-ai` — Expected: FAIL (module introuvable).
- [ ] **Step 3: Implement** le module. Le prompt système (français) fixe : rôle d'assistant d'écriture littéraire, suggestions substituables telles quelles dans la phrase (même temps, personne, genre, nombre), 4 groupes de nuance au plus, 2 à 6 suggestions par groupe, registre parmi la liste fermée, `lemma` = forme du dictionnaire, réponse JSON seule conforme au schéma. Sans contexte, le message utilisateur le dit. L'analyse extrait le premier objet `{…}` du texte, le valide avec zod (champs inconnus ignorés), puis applique filtrage, plafonds et normalisation du registre.
- [ ] **Step 4: Run** `pnpm --filter @writea/api test` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(synonymes): prompt et analyse des réponses de l'IA`.

### Task 3: Comparaison des modèles et choix du modèle par défaut

**Files:**
- Create: `apps/api/src/services/ai-runner.ts`
- Create: `apps/api/scripts/compare-synonym-models.ts`
- Modify: `apps/api/package.json` (script `synonyms:compare`)

**Interfaces:**
- Consumes: `buildSynonymMessages`, `SYNONYM_JSON_SCHEMA`, `parseSynonymResponse` (Task 2).
- Produces: `buildModelInput(model: string, messages): Record<string, unknown>` (ajoute `response_format: { type: "json_schema", json_schema: SYNONYM_JSON_SCHEMA }`, ou `guided_json` pour les modèles `mistralai/`, plus `max_tokens: 1024`, `temperature: 0.3`, et `reasoning: { effort: "low" }` pour `openai/gpt-oss-*`) et `runSynonymModel(ai: Ai, model: string, input: { word: string; context: string }, timeoutMs: number): Promise<unknown>` (rejette au-delà du délai).

- [ ] **Step 1: Write** le script : lit `CLOUDFLARE_ACCOUNT_ID` et `CLOUDFLARE_API_TOKEN` dans l'environnement (jamais affichés), appelle `POST https://api.cloudflare.com/client/v4/accounts/{id}/ai/run/{model}` avec `buildModelInput` pour les 3 modèles × 10 phrases ci-dessous, et imprime par modèle : JSON valide (n/10), latence médiane, et les suggestions des phrases 1, 3 et 6.

  1. « Elle regarda la mer sans un mot. » → regarda
  2. « Il courait vers le port, hors d'haleine. » → courait
  3. « Une lumière sombre baignait la pièce. » → sombre
  4. « Son avenir lui semblait sombre. » → sombre
  5. « — Tais-toi, murmura-t-elle. » → murmura
  6. « Ils jetèrent un coup d'œil par la fenêtre. » → coup d'œil
  7. « La maison était vide depuis l'hiver. » → maison
  8. « Elle trouvait cette idée belle et dangereuse. » → belle
  9. « Il s'éloigna rapidement. » → rapidement
  10. « Ses mains tremblaient de froid. » → tremblaient

- [ ] **Step 2: Run** (consomme quelques centaines de neurones du quota gratuit) :

```bash
CLOUDFLARE_ACCOUNT_ID=43c197621c9fe784a8279d3c34f120ba CLOUDFLARE_API_TOKEN=$(npx wrangler auth token) pnpm --filter @writea/api synonyms:compare
```

  Expected: un tableau par modèle. Retenir le modèle avec le plus de JSON valides, puis les meilleurs accords (phrases 2, 5, 10), puis la latence.
- [ ] **Step 3: Consigner** le résultat (modèle retenu, JSON valides, latence) dans le message de commit ; le modèle retenu devient la valeur de `SYNONYM_MODEL` en Task 5.
- [ ] **Step 4: Commit** `feat(synonymes): appel Workers AI et comparaison des modèles`.

### Task 4: Quota quotidien d'appels IA

**Files:**
- Modify: `apps/api/src/db/schema.ts` (table `aiUsage`)
- Create: `apps/api/drizzle/0001_*.sql` (généré, à relire : uniquement `CREATE TABLE`)
- Create: `apps/api/src/services/ai-quota.ts`
- Test: `apps/api/test/ai-quota.test.ts`

**Interfaces:**
- Produces: table `ai_usage (user_id text not null references user(id) on delete cascade, day text not null, count integer not null default 0, primary key (user_id, day))` et `consumeAiQuota(db: Database, userId: string, limit: number, now?: Date): Promise<boolean>` (incrémente via `INSERT … ON CONFLICT DO UPDATE … RETURNING count`, renvoie `count <= limit`).

- [ ] **Step 1: Write the failing test**

```ts
it("autorise jusqu'à la limite puis refuse, par utilisateur et par jour", async () => {
  const db = createDb(env.DB);
  const [a, b] = [await createUser("quota-a"), await createUser("quota-b")];
  expect(await consumeAiQuota(db, a, 2)).toBe(true);
  expect(await consumeAiQuota(db, a, 2)).toBe(true);
  expect(await consumeAiQuota(db, a, 2)).toBe(false);
  expect(await consumeAiQuota(db, b, 2)).toBe(true);
  expect(await consumeAiQuota(db, a, 2, new Date(Date.now() + 86_400_000))).toBe(true);
});
```

  (`createUser` : inscription via `signUp` de `test/client.ts`, puis lecture de l'id avec `GET /api/auth/get-session`.)
- [ ] **Step 2: Run** `pnpm --filter @writea/api test -- ai-quota` — Expected: FAIL.
- [ ] **Step 3: Implement** le schéma, `pnpm --filter @writea/api db:generate --name ai_usage`, vérifier que le SQL ne contient que `CREATE TABLE`, puis le service.
- [ ] **Step 4: Run** `pnpm --filter @writea/api test` puis `pnpm --filter @writea/api db:migrate:local` — Expected: PASS ; migration `0001` appliquée.
- [ ] **Step 5: Commit** `feat(synonymes): quota quotidien d'appels IA par utilisateur`.

### Task 5: Route `POST /api/synonyms` et configuration

**Files:**
- Modify: `packages/shared/src/schemas.ts` (`synonymRequest`)
- Create: `apps/api/src/routes/synonyms.ts`
- Modify: `apps/api/src/index.ts` (`.route("/synonyms", synonymsRoutes)`)
- Modify: `apps/api/wrangler.jsonc` (`"ai": { "binding": "AI" }`, vars `SYNONYM_MODEL` = modèle retenu en Task 3, `SYNONYM_DAILY_LIMIT` = `"200"`), puis `wrangler types`
- Modify: `apps/api/vitest.config.ts` (`remoteBindings: false`)
- Test: `apps/api/test/synonyms.test.ts`

**Interfaces:**
- Consumes: `lookupThesaurus` (Task 1), `parseSynonymResponse` (Task 2), `runSynonymModel` (Task 3), `consumeAiQuota` (Task 4).
- Produces: `synonymRequest = z.object({ word: z.string().trim().min(1).max(60), context: z.string().max(600).default("") })` et la réponse `{ source: "ai" | "thesaurus"; word; lemma; sense; groups: SynonymGroup[]; dictionary: ThesaurusEntry[]; fallbackReason?: "quota" | "unavailable" | "invalid" }`.

- [ ] **Step 1: Write the failing tests** — `vi.mock("../src/services/ai-runner", …)` pour contrôler `runSynonymModel` :

```ts
it("renvoie les suggestions de l'IA et le dictionnaire sur le lemme", async () => { /* runSynonymModel → JSON valide lemma "regarder" ; thesaurus contient "regarder" → source "ai", dictionary[0].word "regarder" */ });
it("retombe sur le dictionnaire quand l'IA échoue", async () => { /* runSynonymModel rejette → source "thesaurus", fallbackReason "unavailable" */ });
it("retombe sur le dictionnaire quand la réponse est invalide", async () => { /* → fallbackReason "invalid" */ });
it("n'appelle plus l'IA une fois le quota atteint", async () => { /* SYNONYM_DAILY_LIMIT surchargé à "1" via miniflare bindings : 2e appel → fallbackReason "quota", runSynonymModel appelé une seule fois */ });
it("refuse un mot vide ou trop long", async () => { /* 400 */ });
```

- [ ] **Step 2: Run** `pnpm --filter @writea/api test -- synonyms` — Expected: FAIL (404 sur la route). Si `vi.mock` ne s'applique pas au worker appelé via `exports.default.fetch`, le constater ici et tester la route via `app.request(url, init, env)` avec un `env` dont `AI` est un faux (la route lit `c.env.AI`).
- [ ] **Step 3: Implement** la route (authentifiée) : quota → IA (délai 8 000 ms) → analyse → thésaurus sur `lemma ?? word` ; en cas d'échec, `fallbackReason` et `groups: []`.
- [ ] **Step 4: Run** `pnpm typecheck && pnpm --filter @writea/api test` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(synonymes): route POST /api/synonyms avec repli sur le thésaurus`.

### Task 6: Contexte du mot depuis l'éditeur

**Files:**
- Create: `apps/web/src/features/editor/word-context.ts`
- Modify: `apps/web/src/features/editor/markdown-editor.tsx` (`onLookupWord(word: string, context: string)`)
- Modify: `apps/web/src/features/editor/chapter-editor.tsx`, `apps/web/src/features/workspace/workspace-page.tsx` (`lookup` porte `{ term, context, id }`)
- Test: `apps/web/src/features/editor/word-context.test.ts`

**Interfaces:**
- Produces: `wordContext(text: string, from: number, to: number, max = 600): { word: string; context: string }` — mot nettoyé (élision « l' », « qu' », « d' »… retirée, ponctuation de bord retirée) et paragraphe qui le contient, tronqué à `max` caractères centrés sur le mot.

- [ ] **Step 1: Write the failing tests**

```ts
it("renvoie le paragraphe qui contient le mot", () => {
  const text = "Premier paragraphe.\n\nElle regarda la mer.\n\nAutre.";
  const from = text.indexOf("regarda");
  expect(wordContext(text, from, from + 7)).toEqual({ word: "regarda", context: "Elle regarda la mer." });
});
it("extrait le mot sans apostrophe élidée ni ponctuation", () => {
  expect(wordContext("Dans l'ombre, il attendit.", 5, 12).word).toBe("ombre");
  expect(wordContext("Elle regarda, puis partit.", 5, 13).word).toBe("regarda");
});
it("tronque le contexte autour du mot", () => {
  const text = "a ".repeat(1000) + "cible" + " b".repeat(1000);
  const from = text.indexOf("cible");
  const { context } = wordContext(text, from, from + 5);
  expect(context.length).toBeLessThanOrEqual(600);
  expect(context).toContain("cible");
});
```

- [ ] **Step 2: Run** `pnpm --filter @writea/web test` — Expected: FAIL.
- [ ] **Step 3: Implement** `wordContext`, puis le raccourci ⌘⇧S l'utilise sur `wordAtCursor` et transmet `(word, context)` jusqu'à `lookupWord`.
- [ ] **Step 4: Run** `pnpm --filter @writea/web test && pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(synonymes): envoyer le mot et sa phrase depuis l'éditeur`.

### Task 7: Panneau « Dans ce contexte » + « Dictionnaire »

**Files:**
- Modify: `apps/web/src/features/synonyms/synonyms-panel.tsx` (props `initialTerm`, `initialContext`)
- Create: `apps/web/src/features/synonyms/queries.ts`

**Interfaces:**
- Consumes: route `POST /api/synonyms` (Task 5, type inféré par Hono RPC), `GET /api/thesaurus` (existant), `lookup.context` (Task 6).
- Produces: `useSynonyms(word: string, context: string)` — `useQuery` clé `["synonyms", word, context]`, `staleTime: Infinity`, non persistée ; en cas d'échec réseau, la recherche dictionnaire `["thesaurus", word]` (persistée) est utilisée.

- [ ] **Step 1: Implement** le hook et le panneau : sens détecté, groupes (titre de nuance, puces `Button variant="outline" size="xs"` avec badge de registre), squelette pendant le chargement, puis section « Dictionnaire » (lemme affiché s'il diffère du mot) ; message discret selon `fallbackReason` (« Limite quotidienne de suggestions IA atteinte », « Suggestions IA indisponibles ») ; hors ligne, `OfflineUnavailable` seulement si le dictionnaire n'est pas en cache. Une saisie manuelle relance la recherche avec `context: ""`.
- [ ] **Step 2: Verify in browser** (`pnpm dev`, API connectée à Workers AI) : ⌘⇧S sur « regarda » dans « Elle regarda la mer. » → section « Dans ce contexte » avec des formes au passé simple ; un clic remplace le mot ; section « Dictionnaire » sur « regarder ».
- [ ] **Step 3: Verify offline** — test nommé `bascule sur le dictionnaire quand la recherche IA échoue hors ligne` : API arrêtée après une recherche de « maison », relancer la recherche → le dictionnaire en cache s'affiche, sans message d'erreur bloquant.
- [ ] **Step 4: Run** `pnpm typecheck && pnpm lint && pnpm test && pnpm --filter @writea/web build` — Expected: tout vert.
- [ ] **Step 5: Commit** `feat(synonymes): panneau de suggestions en contexte`.

### Task 8: Documentation et vérification finale

**Files:**
- Modify: `README.md` (fonctionnalité, binding AI, variables, quota, déploiement : `db:migrate:remote` pour `0001`)

- [ ] **Step 1: Update** le README (section Fonctionnalités, Développement local : le binding AI s'exécute sur le compte connecté ; Déploiement : appliquer la migration `0001`).
- [ ] **Step 2: Run** `pnpm typecheck && pnpm lint && pnpm test` — Expected: tout vert.
- [ ] **Step 3: Commit** `docs: synonymes en contexte par IA`.

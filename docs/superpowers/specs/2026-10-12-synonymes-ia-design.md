# Synonymes en contexte par IA — conception

Date : 2026-10-12 · Statut : validé en conversation, en attente de relecture écrite

## Contexte et objectif

Le panneau Synonymes s'appuie sur le thésaurus LibreOffice importé dans D1. Sur des mots courants de roman, il montre trois limites :

1. les verbes conjugués sont introuvables (« courait », « regarda », « murmura » : aucun résultat) ;
2. les propositions sont à l'infinitif ou au masculin et doivent être réaccordées à la main ;
3. la phrase n'est pas prise en compte (« sombre » : 114 synonymes mêlant trois sens).

Objectif : proposer, pour le mot sous le curseur, des synonymes **adaptés à la phrase**, **directement substituables** (conjugaison, accord) et **classés par nuance**, sans perdre la disponibilité actuelle du dictionnaire.

Décisions prises avec l'utilisateur :

- approche **hybride** : l'IA est la recherche principale, le thésaurus reste en secours et en complément ;
- modèle **open source « style GPT », gratuit au départ** : Workers AI (quota gratuit de 10 000 neurones par jour), modèle choisi après comparaison entre `@cf/openai/gpt-oss-120b`, `@cf/openai/gpt-oss-20b` et `@cf/mistralai/mistral-small-3.1-24b-instruct`.

## Hors périmètre

- Téléchargement du thésaurus complet sur l'appareil pour un usage hors ligne intégral (option future).
- Reformulation de phrases entières, suggestions de style, correction orthographique.
- Mise en cache serveur des réponses de l'IA (une même phrase se répète rarement).

## Architecture

```
Éditeur ──⌘⇧S / panneau──▶ POST /api/synonyms { word, context }
                                   │
                         quota quotidien (D1 ai_usage)
                                   │ dans le quota
                                   ▼
                      services/synonym-ai.ts ──▶ env.AI.run(modèle)
                                   │ réponse JSON validée (zod)
                                   ▼
            { source: "ai", lemma, sense, groups[] } ou repli thésaurus
```

### API : `POST /api/synonyms`

Authentifiée. Corps validé par zod :

- `word` : 1 à 60 caractères, le mot (ou l'expression sélectionnée) à remplacer ;
- `context` : 0 à 600 caractères, la phrase qui le contient (l'éditeur envoie le paragraphe autour du curseur, tronqué autour du mot).

Réponse :

```ts
type SynonymSuggestions = {
  source: "ai" | "thesaurus";
  word: string;
  lemma: string | null;          // forme du dictionnaire (« regarder » pour « regarda »)
  sense: string | null;          // sens dans la phrase, en quelques mots
  groups: {
    label: string;               // nuance : « regard rapide », « regard appuyé »…
    suggestions: {
      text: string;              // prêt à remplacer le mot tel quel (accordé, conjugué)
      register: "courant" | "soutenu" | "familier" | "littéraire" | null;
    }[];
  }[];
  dictionary: Entry[];           // résultats du thésaurus (format actuel), sur le lemme si connu
  fallbackReason?: "quota" | "unavailable" | "invalid";
};
```

La route existante `GET /api/thesaurus` est conservée (recherche par mot seul, hors ligne via le cache).

### Service IA (`apps/api/src/services/synonym-ai.ts`)

- Fonction pure de construction du prompt (système en français : rôle d'assistant d'écriture, contraintes de sortie) + fonction d'analyse qui extrait et valide le JSON avec zod. Les deux sont testées sans appel réseau.
- Appel `env.AI.run(model, { messages, response_format | guided_json, max_tokens, temperature: 0.3 })`, avec un délai maximal de 8 s (`AbortSignal.timeout` / `Promise.race`).
- Contraintes demandées au modèle : 3 à 4 groupes de nuance maximum, 2 à 6 suggestions par groupe, suggestions en français, substituables telles quelles dans la phrase fournie, sans répéter le mot d'origine, registre parmi la liste fermée.
- Post-traitement : suppression des doublons, des suggestions vides et du mot d'origine.
- Le modèle est un réglage (`SYNONYM_MODEL` dans `wrangler.jsonc`, valeur par défaut fixée après la comparaison).

### Repli

Le thésaurus répond (avec `fallbackReason`) quand :

- le quota quotidien de l'utilisateur est atteint (`quota`) ;
- l'appel échoue ou dépasse 8 s (`unavailable`) ;
- la réponse n'est pas un JSON valide au regard du schéma (`invalid`).

Le thésaurus est interrogé sur le lemme renvoyé par l'IA s'il existe, sinon sur le mot, ce qui corrige aussi le cas « courait » quand l'IA a répondu.

### Quota

Nouvelle table D1 `ai_usage (user_id, day, count)`, clé primaire `(user_id, day)`, migration purement additive (`CREATE TABLE`). Limite par défaut : `SYNONYM_DAILY_LIMIT = 200` appels IA par utilisateur et par jour (UTC), configurable dans `wrangler.jsonc`. L'incrément se fait par `INSERT … ON CONFLICT DO UPDATE … RETURNING count`.

## Interface (panneau Synonymes)

- Déclenchement inchangé : ⌘⇧S ou saisie dans le champ. Le raccourci envoie le mot et son contexte ; une saisie manuelle n'envoie pas de contexte et l'IA répond alors sur le mot seul (synonymes à la forme saisie).
- Section **« Dans ce contexte »** : sens détecté, puis groupes de puces avec un badge de registre ; squelette de chargement pendant l'appel.
- Section **« Dictionnaire »** en dessous : résultats du thésaurus (lemme indiqué quand il diffère du mot).
- Quand l'IA n'a pas répondu, un message discret indique la raison (quota atteint, IA indisponible) et le dictionnaire s'affiche seul.
- Hors ligne : comportement actuel (mots déjà recherchés sur l'appareil).
- Un clic remplace le mot sous le curseur (la suggestion peut contenir plusieurs mots ; la majuscule initiale est conservée).

## Configuration

`wrangler.jsonc` : binding `"ai": { "binding": "AI" }`, variables `SYNONYM_MODEL` et `SYNONYM_DAILY_LIMIT`. En développement local, le binding AI s'exécute à distance sur le compte Cloudflare connecté (`wrangler login`) et consomme le quota gratuit.

## Choix du modèle

Avant de fixer `SYNONYM_MODEL`, comparaison des trois modèles candidats sur 10 phrases représentatives (passé simple, imparfait, adjectif ambigu, expression figée, dialogue) : respect du format JSON, justesse des accords, pertinence des nuances, latence, neurones consommés. Le résultat est consigné dans le message de commit et le README.

## Tests

- Unitaires (service IA) : construction du prompt, analyse d'une réponse valide, réponse entourée de texte, JSON invalide, doublons et mot d'origine filtrés.
- Intégration (vitest-pool-workers, binding AI remplacé par un faux) : réponse IA nominale, repli sur erreur, repli sur JSON invalide, quota atteint, recherche thésaurus sur le lemme.
- Navigateur : ⌘⇧S sur « regarda » dans une phrase, choix d'une suggestion, mode hors ligne.

## Risques

- Qualité variable des modèles open source en français littéraire : mitigée par la comparaison préalable et le repli sur le dictionnaire.
- Format de sortie non garanti (JSON mode non listé officiellement pour ces modèles) : validation stricte et repli.
- Dépassement du quota gratuit : quota par utilisateur ; au-delà, bascule automatique sur le dictionnaire, et coût de l'ordre de 0,05 $ pour 100 recherches sur l'offre payante.

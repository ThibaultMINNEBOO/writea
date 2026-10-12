import { z } from "zod";

export const REGISTERS = ["courant", "soutenu", "familier", "littéraire"] as const;
export type Register = (typeof REGISTERS)[number];

export type SynonymGroup = {
  label: string;
  suggestions: { text: string; register: Register | null }[];
};

export type AiSynonyms = { lemma: string | null; sense: string | null; groups: SynonymGroup[] };

export type ChatMessage = { role: "system" | "user"; content: string };

const MAX_GROUPS = 4;
const MAX_SUGGESTIONS = 6;

const SYSTEM_PROMPT = `Tu es un assistant d'écriture pour des auteurs de fiction francophones.
On te donne un mot (ou une courte expression) et, si possible, la phrase où il apparaît.
Propose des synonymes qui remplacent le mot TEL QUEL dans cette phrase : même temps, même personne, même genre, même nombre, même construction. N'invente pas de mots, n'explique rien.
Regroupe les synonymes par nuance de sens (4 groupes au maximum, 2 à 6 synonymes par groupe), du plus proche au plus éloigné du sens dans la phrase.
Pour chaque synonyme, indique son registre : "courant", "soutenu", "familier" ou "littéraire".
Indique aussi "lemma", la forme du mot dans le dictionnaire (infinitif, masculin singulier), et "sense", le sens du mot dans la phrase en quelques mots.
Réponds uniquement par un objet JSON de la forme {"lemma": string, "sense": string, "groups": [{"label": string, "suggestions": [{"text": string, "register": string}]}]}.`;

export const SYNONYM_JSON_SCHEMA = {
  type: "object",
  properties: {
    lemma: { type: "string" },
    sense: { type: "string" },
    groups: {
      type: "array",
      maxItems: MAX_GROUPS,
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          suggestions: {
            type: "array",
            maxItems: MAX_SUGGESTIONS,
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                register: { type: "string", enum: [...REGISTERS] },
              },
              required: ["text", "register"],
            },
          },
        },
        required: ["label", "suggestions"],
      },
    },
  },
  required: ["lemma", "sense", "groups"],
} as const;

export function buildSynonymMessages(input: { word: string; context: string }): ChatMessage[] {
  const context = input.context.trim();
  const user = context
    ? `Mot à remplacer : « ${input.word} »\nPhrase : ${context}`
    : `Mot à remplacer : « ${input.word} » (sans contexte : propose des synonymes à la même forme).`;
  return [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: user },
  ];
}

const modelOutputSchema = z.object({
  lemma: z.string().nullish(),
  sense: z.string().nullish(),
  groups: z.array(
    z.object({
      label: z.string().catch(""),
      suggestions: z.array(z.object({ text: z.string(), register: z.unknown().optional() })),
    }),
  ),
});

function parseJsonObject(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

/** Workers AI models answer as a string, `{ response }` or an OpenAI-style `{ choices }`. */
function extractJson(output: unknown): unknown {
  if (typeof output === "string") return parseJsonObject(output);
  if (!output || typeof output !== "object") return null;
  if ("response" in output) return extractJson(output.response) ?? output.response;
  if ("choices" in output && Array.isArray(output.choices)) {
    const [choice] = output.choices;
    if (choice && typeof choice === "object" && "message" in choice) {
      const { message } = choice;
      if (message && typeof message === "object" && "content" in message) {
        return extractJson(message.content);
      }
    }
    return null;
  }
  return output;
}

const toRegister = (value: unknown): Register | null =>
  REGISTERS.find((register) => register === value) ?? null;

const blankToNull = (value: string | null | undefined) => value?.trim() || null;

export function parseSynonymResponse(output: unknown, word: string): AiSynonyms | null {
  const parsed = modelOutputSchema.safeParse(extractJson(output));
  if (!parsed.success) return null;

  const seen = new Set([word.trim().toLocaleLowerCase("fr")]);
  const groups: SynonymGroup[] = [];
  for (const group of parsed.data.groups) {
    const suggestions: SynonymGroup["suggestions"] = [];
    for (const suggestion of group.suggestions) {
      const text = suggestion.text.trim();
      const key = text.toLocaleLowerCase("fr");
      if (!text || seen.has(key)) continue;
      seen.add(key);
      suggestions.push({ text, register: toRegister(suggestion.register) });
    }
    if (suggestions.length > 0) {
      groups.push({
        label: group.label.trim(),
        suggestions: suggestions.slice(0, MAX_SUGGESTIONS),
      });
    }
  }
  if (groups.length === 0) return null;

  return {
    lemma: blankToNull(parsed.data.lemma),
    sense: blankToNull(parsed.data.sense),
    groups: groups.slice(0, MAX_GROUPS),
  };
}

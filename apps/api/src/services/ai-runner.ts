import { buildSynonymMessages, type ChatMessage, SYNONYM_JSON_SCHEMA } from "./synonym-ai";

export const SYNONYM_MODELS = [
  "@cf/openai/gpt-oss-120b",
  "@cf/openai/gpt-oss-20b",
  "@cf/mistralai/mistral-small-3.1-24b-instruct",
] as const;

export type SynonymModel = (typeof SYNONYM_MODELS)[number];

export const isSynonymModel = (model: string): model is SynonymModel =>
  SYNONYM_MODELS.some((candidate) => candidate === model);

export function buildModelInput(model: SynonymModel, messages: ChatMessage[]) {
  const common = { messages, max_tokens: 1024, temperature: 0.3 };
  if (model.startsWith("@cf/mistralai/")) return { ...common, guided_json: SYNONYM_JSON_SCHEMA };
  return {
    ...common,
    response_format: { type: "json_schema", json_schema: SYNONYM_JSON_SCHEMA },
    reasoning: { effort: "low" },
  };
}

export class AiTimeoutError extends Error {}

export async function runSynonymModel(
  ai: Ai,
  model: SynonymModel,
  input: { word: string; context: string },
  timeoutMs: number,
): Promise<unknown> {
  const inputs = buildModelInput(model, buildSynonymMessages(input));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new AiTimeoutError("Délai dépassé")), timeoutMs);
  });
  try {
    return await Promise.race([ai.run(model, inputs), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

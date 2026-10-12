import { synonymRequest } from "@writea/shared/schemas";
import { Hono } from "hono";
import type { AuthedEnv } from "../env";
import { validate } from "../lib/validator";
import { requireUser } from "../middleware/context";
import { consumeAiQuota } from "../services/ai-quota";
import { isSynonymModel, runSynonymModel } from "../services/ai-runner";
import { type AiSynonyms, parseSynonymResponse } from "../services/synonym-ai";
import { lookupThesaurus } from "../services/thesaurus";

const AI_TIMEOUT_MS = 8_000;
const DEFAULT_DAILY_LIMIT = 200;

function dailyLimit(value: string | undefined) {
  const limit = Number(value);
  if (value?.trim() && Number.isFinite(limit) && limit >= 0) return limit;
  console.warn(`SYNONYM_DAILY_LIMIT invalide (« ${value} »), limite par défaut utilisée.`);
  return DEFAULT_DAILY_LIMIT;
}

type FallbackReason = "quota" | "unavailable" | "invalid";

export const synonymsRoutes = new Hono<AuthedEnv>()
  .use(requireUser)
  .post("/", validate("json", synonymRequest), async (c) => {
    const { word, context } = c.req.valid("json");
    let suggestions: AiSynonyms | null = null;
    let fallbackReason: FallbackReason | undefined;

    const model = c.env.SYNONYM_MODEL;
    const allowed = await consumeAiQuota(
      c.var.db,
      c.var.user.id,
      dailyLimit(c.env.SYNONYM_DAILY_LIMIT),
    );
    if (!allowed) {
      fallbackReason = "quota";
    } else if (!isSynonymModel(model)) {
      fallbackReason = "unavailable";
    } else {
      try {
        const output = await runSynonymModel(c.env.AI, model, { word, context }, AI_TIMEOUT_MS);
        suggestions = parseSynonymResponse(output, word);
        if (!suggestions) fallbackReason = "invalid";
      } catch (error) {
        console.error("Synonymes IA indisponibles", error);
        fallbackReason = "unavailable";
      }
    }

    const dictionary = await lookupThesaurus(c.var.db, suggestions?.lemma ?? word);
    return c.json({
      source: suggestions ? ("ai" as const) : ("thesaurus" as const),
      word,
      lemma: suggestions?.lemma ?? null,
      sense: suggestions?.sense ?? null,
      groups: suggestions?.groups ?? [],
      dictionary,
      ...(fallbackReason ? { fallbackReason } : {}),
    });
  });

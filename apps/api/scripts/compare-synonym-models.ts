import { buildModelInput, SYNONYM_MODELS } from "../src/services/ai-runner";
import { buildSynonymMessages, parseSynonymResponse } from "../src/services/synonym-ai";

const SAMPLES = [
  { context: "Elle regarda la mer sans un mot.", word: "regarda" },
  { context: "Il courait vers le port, hors d'haleine.", word: "courait" },
  { context: "Une lumière sombre baignait la pièce.", word: "sombre" },
  { context: "Son avenir lui semblait sombre.", word: "sombre" },
  { context: "— Tais-toi, murmura-t-elle.", word: "murmura" },
  { context: "Ils jetèrent un coup d'œil par la fenêtre.", word: "coup d'œil" },
  { context: "La maison était vide depuis l'hiver.", word: "maison" },
  { context: "Elle trouvait cette idée belle et dangereuse.", word: "belle" },
  { context: "Il s'éloigna rapidement.", word: "rapidement" },
  { context: "Ses mains tremblaient de froid.", word: "tremblaient" },
];
const SHOWN = new Set([0, 1, 4, 9]);

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!accountId || !token) {
  throw new Error("Définir CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN.");
}

async function run(model: string, inputs: unknown) {
  const started = performance.now();
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(inputs),
    },
  );
  const body: unknown = await response.json();
  const result = body && typeof body === "object" && "result" in body ? body.result : body;
  return { ok: response.ok, result, ms: Math.round(performance.now() - started) };
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

for (const model of SYNONYM_MODELS) {
  const latencies: number[] = [];
  let valid = 0;
  console.log(`\n=== ${model}`);
  for (const [index, sample] of SAMPLES.entries()) {
    const { ok, result, ms } = await run(
      model,
      buildModelInput(model, buildSynonymMessages(sample)),
    );
    latencies.push(ms);
    const parsed = ok ? parseSynonymResponse(result, sample.word) : null;
    if (parsed) valid++;
    if (!SHOWN.has(index)) continue;
    const summary = parsed
      ? parsed.groups
          .map((g) => `${g.label}: ${g.suggestions.map((s) => s.text).join(", ")}`)
          .join(" | ")
      : `INVALIDE ${JSON.stringify(result).slice(0, 160)}`;
    console.log(`  « ${sample.word} » (${ms} ms, lemme ${parsed?.lemma ?? "?"}) → ${summary}`);
  }
  console.log(
    `  JSON valides : ${valid}/${SAMPLES.length} — latence médiane : ${median(latencies)} ms`,
  );
}

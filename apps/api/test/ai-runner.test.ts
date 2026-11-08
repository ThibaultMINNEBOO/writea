import { describe, expect, it } from "vitest";
import { buildModelInput, isSynonymModel } from "../src/services/ai-runner";
import { SYNONYM_JSON_SCHEMA } from "../src/services/synonym-ai";

const messages = [{ role: "user" as const, content: "« sombre »" }];

describe("buildModelInput", () => {
  it("demande un JSON conforme au schéma et un raisonnement court aux modèles gpt-oss", () => {
    const input = buildModelInput("@cf/openai/gpt-oss-120b", messages);
    expect(input).toMatchObject({
      messages,
      response_format: { type: "json_schema", json_schema: SYNONYM_JSON_SCHEMA },
      reasoning: { effort: "low" },
      temperature: 0.3,
    });
  });

  it("utilise guided_json pour Mistral", () => {
    const input = buildModelInput("@cf/mistralai/mistral-small-3.1-24b-instruct", messages);
    expect(input).toMatchObject({ guided_json: SYNONYM_JSON_SCHEMA });
    expect(input).not.toHaveProperty("response_format");
    expect(input).not.toHaveProperty("reasoning");
  });
});

describe("isSynonymModel", () => {
  it("n'accepte que les modèles comparés", () => {
    expect(isSynonymModel("@cf/openai/gpt-oss-20b")).toBe(true);
    expect(isSynonymModel("@cf/meta/llama-3.1-8b-instruct")).toBe(false);
  });
});

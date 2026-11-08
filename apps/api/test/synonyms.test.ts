import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDb } from "../src/db/client";
import { thesaurus } from "../src/db/schema";
import app from "../src/index";
import { body, type Session, signUp } from "./client";

let answer: () => Promise<unknown> = async () => null;
let aiCalls = 0;
const fakeAi = {
  run: () => {
    aiCalls++;
    return answer();
  },
} as unknown as Ai;
const answerWith = (value: unknown) => {
  answer = async () => value;
};

type SynonymResponse = {
  source: "ai" | "thesaurus";
  lemma: string | null;
  groups: { suggestions: { text: string }[] }[];
  dictionary: { word: string }[];
  fallbackReason?: string;
};

const aiAnswer = {
  response: {
    lemma: "regarder",
    sense: "porter les yeux sur",
    groups: [{ label: "observer", suggestions: [{ text: "contempla", register: "soutenu" }] }],
  },
};

let users = 0;
const newSession = () => signUp(`synonymes-${++users}@exemple.fr`);

const suggest = (
  session: Session,
  json: unknown,
  overrides: { SYNONYM_DAILY_LIMIT?: string } = {},
) =>
  app.request(
    "http://localhost:5173/api/synonyms",
    {
      method: "POST",
      headers: {
        Cookie: session.cookie,
        Origin: "http://localhost:5173",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(json),
    },
    { ...env, AI: fakeAi, ...overrides },
  );

describe("POST /api/synonyms", () => {
  beforeAll(async () => {
    await createDb(env.DB)
      .insert(thesaurus)
      .values({ key: "regarder", word: "regarder", partOfSpeech: "verbe", synonyms: ["voir"] });
  });

  beforeEach(() => {
    aiCalls = 0;
  });

  it("renvoie les suggestions de l'IA et le dictionnaire sur le lemme", async () => {
    answerWith(aiAnswer);
    const response = await suggest(await newSession(), {
      word: "regarda",
      context: "Elle regarda la mer.",
    });
    const result = await body<SynonymResponse>(response);
    expect(result).toMatchObject({ source: "ai", lemma: "regarder" });
    expect(result.groups[0]?.suggestions[0]?.text).toBe("contempla");
    expect(result.dictionary.map((entry) => entry.word)).toEqual(["regarder"]);
    expect(result.fallbackReason).toBeUndefined();
  });

  it("retombe sur le dictionnaire quand l'IA échoue", async () => {
    answer = async () => {
      throw new Error("panne");
    };
    const result = await body<SynonymResponse>(
      await suggest(await newSession(), { word: "regarder", context: "" }),
    );
    expect(result).toMatchObject({
      source: "thesaurus",
      fallbackReason: "unavailable",
      groups: [],
    });
    expect(result.dictionary.map((entry) => entry.word)).toEqual(["regarder"]);
  });

  it("retombe sur le dictionnaire quand la réponse est invalide", async () => {
    answerWith({ response: "désolé, je ne peux pas" });
    const result = await body<SynonymResponse>(
      await suggest(await newSession(), { word: "regarder" }),
    );
    expect(result).toMatchObject({ source: "thesaurus", fallbackReason: "invalid" });
  });

  it("n'appelle plus l'IA une fois le quota atteint", async () => {
    answerWith(aiAnswer);
    const session = await newSession();
    await suggest(session, { word: "regarda" });
    await suggest(session, { word: "regarda" });
    const result = await body<SynonymResponse>(await suggest(session, { word: "regarda" }));
    expect(result).toMatchObject({ source: "thesaurus", fallbackReason: "quota" });
    expect(aiCalls).toBe(2);
  });

  it("applique la limite par défaut quand SYNONYM_DAILY_LIMIT n'est pas un nombre", async () => {
    answerWith(aiAnswer);
    const result = await body<SynonymResponse>(
      await suggest(await newSession(), { word: "regarda" }, { SYNONYM_DAILY_LIMIT: "abc" }),
    );
    expect(result.source).toBe("ai");
    expect(aiCalls).toBe(1);
  });

  it("refuse un mot vide ou trop long", async () => {
    const session = await newSession();
    expect((await suggest(session, { word: "  " })).status).toBe(400);
    expect((await suggest(session, { word: "x".repeat(61) })).status).toBe(400);
    expect(aiCalls).toBe(0);
  });
});

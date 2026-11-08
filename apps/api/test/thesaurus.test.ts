import { env } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import { createDb } from "../src/db/client";
import { thesaurus } from "../src/db/schema";
import { lookupThesaurus } from "../src/services/thesaurus";

describe("lookupThesaurus", () => {
  beforeAll(async () => {
    await createDb(env.DB)
      .insert(thesaurus)
      .values([
        { key: "maison", word: "maison", partOfSpeech: "nom", synonyms: ["demeure", "logis"] },
        { key: "regarder", word: "regarder", partOfSpeech: "verbe", synonyms: ["contempler"] },
      ]);
  });

  it("trouve un mot par sa forme normalisée et son singulier", async () => {
    const entries = await lookupThesaurus(createDb(env.DB), "Maisons");
    expect(entries.map((entry) => entry.word)).toEqual(["maison"]);
  });

  it("renvoie une liste vide pour un mot inconnu", async () => {
    expect(await lookupThesaurus(createDb(env.DB), "zzz")).toEqual([]);
  });
});

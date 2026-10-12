import { describe, expect, it } from "vitest";
import { pickDictionary } from "./pick-dictionary";

const entry = (word: string) => ({
  word,
  meanings: [{ id: 1, partOfSpeech: null, synonyms: ["x"] }],
});

describe("pickDictionary", () => {
  it("préfère le dictionnaire du lemme renvoyé par l'IA", () => {
    expect(
      pickDictionary("éclata", { lemma: "éclater", dictionary: [entry("éclater")] }, []),
    ).toEqual({ entries: [entry("éclater")], lookedUp: "éclater" });
  });

  it("garde la recherche immédiate quand le lemme est inconnu du dictionnaire", () => {
    expect(
      pickDictionary("coup d'œil", { lemma: "coup d'œil", dictionary: [] }, [entry("coup")]),
    ).toEqual({ entries: [entry("coup")], lookedUp: "coup d'œil" });
  });

  it("utilise la recherche immédiate sans réponse de l'IA", () => {
    expect(pickDictionary("maison", undefined, [entry("maison")])).toEqual({
      entries: [entry("maison")],
      lookedUp: "maison",
    });
  });
});

import { describe, expect, it } from "vitest";
import { wordContext } from "./word-context";

describe("wordContext", () => {
  it("renvoie le paragraphe qui contient le mot", () => {
    const text = "Premier paragraphe.\n\nElle regarda la mer.\n\nAutre.";
    const from = text.indexOf("regarda");
    expect(wordContext(text, from, from + 7)).toEqual({
      word: "regarda",
      context: "Elle regarda la mer.",
    });
  });

  it("extrait le mot sans apostrophe élidée ni ponctuation", () => {
    expect(wordContext("Dans l'ombre, il attendit.", 5, 12).word).toBe("ombre");
    expect(wordContext("Elle regarda, puis partit.", 5, 13).word).toBe("regarda");
    expect(wordContext("Il jeta un coup d'œil.", 11, 21).word).toBe("coup d'œil");
  });

  it("tronque le contexte autour du mot", () => {
    const text = `${"a ".repeat(1000)}cible${" b".repeat(1000)}`;
    const from = text.indexOf("cible");
    const { context } = wordContext(text, from, from + 5);
    expect(context.length).toBeLessThanOrEqual(600);
    expect(context).toContain("cible");
  });
});

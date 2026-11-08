import { describe, expect, it } from "vitest";
import { buildSynonymMessages, parseSynonymResponse } from "../src/services/synonym-ai";

const valid = {
  lemma: "regarder",
  sense: "porter les yeux sur",
  groups: [
    {
      label: "regard rapide",
      suggestions: [
        { text: "jeta un coup d'œil", register: "courant" },
        { text: "lorgna", register: "familier" },
      ],
    },
  ],
};

const suggestion = (text: string) => ({ text, register: null });

describe("parseSynonymResponse", () => {
  it("lit les formats de sortie des modèles Workers AI", () => {
    const outputs = [
      JSON.stringify(valid),
      { response: valid },
      { response: `\`\`\`json\n${JSON.stringify(valid)}\n\`\`\`` },
      { choices: [{ message: { content: `Voici : ${JSON.stringify(valid)}` } }] },
    ];
    for (const output of outputs) {
      expect(parseSynonymResponse(output, "regarda")?.lemma).toBe("regarder");
    }
  });

  it("filtre le mot d'origine et les doublons sans tenir compte de la casse", () => {
    const output = {
      response: {
        lemma: null,
        sense: null,
        groups: [
          {
            label: "a",
            suggestions: [suggestion("Regarda"), suggestion("contempla"), suggestion("Contempla")],
          },
        ],
      },
    };
    const parsed = parseSynonymResponse(output, "regarda");
    expect(parsed?.groups[0]?.suggestions.map((s) => s.text)).toEqual(["contempla"]);
  });

  it("plafonne à 4 groupes de 6 suggestions et supprime les groupes vides", () => {
    const groups = Array.from({ length: 6 }, (_, g) => ({
      label: `nuance ${g}`,
      suggestions: Array.from({ length: 8 }, (_, s) => suggestion(`mot${g}-${s}`)),
    }));
    groups.unshift({ label: "vide", suggestions: [suggestion("regarda")] });
    const parsed = parseSynonymResponse(
      { response: { lemma: null, sense: null, groups } },
      "regarda",
    );
    expect(parsed?.groups.map((group) => group.label)).toEqual([
      "nuance 0",
      "nuance 1",
      "nuance 2",
      "nuance 3",
    ]);
    expect(parsed?.groups.every((group) => group.suggestions.length === 6)).toBe(true);
  });

  it("ramène un registre inconnu à null", () => {
    const output = {
      response: {
        groups: [{ label: "a", suggestions: [{ text: "contempla", register: "poétique" }] }],
      },
    };
    expect(parseSynonymResponse(output, "regarda")?.groups[0]?.suggestions[0]?.register).toBeNull();
  });

  it("renvoie null pour une sortie invalide ou sans suggestion", () => {
    expect(parseSynonymResponse("pas du json", "x")).toBeNull();
    expect(parseSynonymResponse({ response: { groups: [] } }, "x")).toBeNull();
    expect(parseSynonymResponse(null, "x")).toBeNull();
  });
});

describe("buildSynonymMessages", () => {
  it("construit un prompt français contenant le mot et sa phrase", () => {
    const [system, user] = buildSynonymMessages({
      word: "regarda",
      context: "Elle regarda la mer.",
    });
    expect(system?.role).toBe("system");
    expect(user?.role).toBe("user");
    expect(user?.content).toContain("« regarda »");
    expect(user?.content).toContain("Elle regarda la mer.");
  });

  it("signale l'absence de contexte", () => {
    const [, user] = buildSynonymMessages({ word: "sombre", context: "" });
    expect(user?.content).toContain("sans contexte");
  });
});

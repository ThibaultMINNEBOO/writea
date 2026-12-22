import { describe, expect, it } from "vitest";
import { extendPassage, type Line, toSentences, wordAt } from "./passage";

const first = "Le vent s'était levé. Jeanne poussa la porte.";
const second = "— Quoi ! dit-elle. Encore toi ?";
const lines: Line[] = [
  { start: 0, text: first },
  { start: first.length, text: second },
];
const text = first + second;
const offsetOf = (word: string) => text.indexOf(word);
const read = (offsets: { start: number; end: number } | null) =>
  offsets && text.slice(offsets.start, offsets.end);

describe("wordAt", () => {
  it("prend le mot entier, apostrophe et trait d'union compris", () => {
    expect(read(wordAt(lines, offsetOf("s'était") + 4, "line-end"))).toBe("s'était");
    expect(read(wordAt(lines, offsetOf("dit-elle") + 5, "line-end"))).toBe("dit-elle");
  });

  it("prend le mot le plus proche quand le doigt tombe sur la ponctuation", () => {
    expect(read(wordAt(lines, offsetOf("— Quoi"), "line-end"))).toBe("porte");
    expect(read(wordAt(lines, offsetOf("— Quoi"), "line-start"))).toBe("Quoi");
  });

  it("ne colle pas deux mots séparés par un retour à la ligne", () => {
    const broken: Line[] = [
      { start: 0, text: "la mer" },
      { start: 6, text: "la nuit" },
    ];
    expect(wordAt(broken, 6, "line-end")).toEqual({ start: 3, end: 6 });
    expect(wordAt(broken, 6, "line-start")).toEqual({ start: 6, end: 8 });
  });

  it("ne renvoie rien sans mot", () => {
    expect(wordAt([{ start: 0, text: "…" }], 0, "line-start")).toBeNull();
    expect(wordAt([], 0, "line-start")).toBeNull();
  });
});

describe("extendPassage", () => {
  const passage = { start: 10, end: 20 };

  it("commence par le mot touché", () => {
    expect(extendPassage(null, { start: 3, end: 5 })).toEqual({ start: 3, end: 5 });
  });

  it("avance le début quand le mot est avant le passage", () => {
    expect(extendPassage(passage, { start: 3, end: 5 })).toEqual({ start: 3, end: 20 });
  });

  it("déplace la fin quand le mot est après ou dans le passage", () => {
    expect(extendPassage(passage, { start: 30, end: 34 })).toEqual({ start: 10, end: 34 });
    expect(extendPassage(passage, { start: 12, end: 14 })).toEqual({ start: 10, end: 14 });
  });
});

describe("toSentences", () => {
  const passageOf = (word: string) => ({
    start: offsetOf(word),
    end: offsetOf(word) + word.length,
  });

  it("étend à la phrase entière", () => {
    expect(read(toSentences(lines, passageOf("poussa")))).toBe("Jeanne poussa la porte.");
  });

  it("garde l'incise avec la réplique", () => {
    expect(read(toSentences(lines, passageOf("Quoi")))).toBe("— Quoi ! dit-elle.");
  });

  it("couvre toutes les phrases du passage", () => {
    const passage = { start: offsetOf("poussa"), end: offsetOf("Encore") + 6 };
    expect(read(toSentences(lines, passage))).toBe(
      "Jeanne poussa la porte.— Quoi ! dit-elle. Encore toi ?",
    );
  });
});

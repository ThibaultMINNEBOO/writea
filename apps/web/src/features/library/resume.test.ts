import { describe, expect, it } from "vitest";
import { lastSentence, latestChapter } from "./resume";

describe("lastSentence", () => {
  it("garde la dernière phrase du dernier paragraphe écrit", () => {
    expect(lastSentence("Il pleuvait.\n\nLe chien se leva. Elle suivit.\n\n")).toBe("Elle suivit.");
  });

  it("garde une réplique suivie de son incise", () => {
    expect(lastSentence("Il attendit.\n— Quoi ! dit-elle.")).toBe("— Quoi ! dit-elle.");
  });

  it("retire la mise en forme et ignore les séparateurs de scène", () => {
    expect(lastSentence("> Elle était **enfin** *seule*.\n\n***\n")).toBe(
      "Elle était enfin seule.",
    );
  });

  it("accepte une phrase inachevée", () => {
    expect(lastSentence("Il ouvrit. Derrière la porte")).toBe("Derrière la porte");
  });

  it("ne renvoie rien pour un chapitre vide", () => {
    expect(lastSentence(" \n\n---\n")).toBeNull();
  });
});

describe("latestChapter", () => {
  it("choisit le chapitre modifié en dernier", () => {
    const chapters = [
      { id: "a", updatedAt: "2026-12-01T08:00:00.000Z" },
      { id: "b", updatedAt: "2026-12-03T08:00:00.000Z" },
      { id: "c", updatedAt: "2026-12-02T08:00:00.000Z" },
    ];
    expect(latestChapter(chapters)?.id).toBe("b");
    expect(latestChapter([])).toBeUndefined();
  });
});

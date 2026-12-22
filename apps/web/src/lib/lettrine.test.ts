import { describe, expect, it } from "vitest";
import { lettrine } from "./lettrine";

describe("lettrine", () => {
  it.each([
    ["Le Rouge et le Noir", "R"],
    ["L’Étranger", "É"],
    ["L'Assommoir", "A"],
    ["Germinal", "G"],
    ["« Nana »", "N"],
    ["Les", "L"],
    ["1984", "1"],
    ["…", ""],
  ])("choisit l'initiale de %s", (title, initial) => {
    expect(lettrine(title)).toBe(initial);
  });
});

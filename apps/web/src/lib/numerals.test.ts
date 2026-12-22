import { describe, expect, it } from "vitest";
import { toRoman } from "./numerals";

describe("toRoman", () => {
  it.each([
    [1, "I"],
    [4, "IV"],
    [9, "IX"],
    [14, "XIV"],
    [38, "XXXVIII"],
    [40, "XL"],
    [99, "XCIX"],
    [2026, "MMXXVI"],
  ])("écrit %i en chiffres romains", (value, numeral) => {
    expect(toRoman(value)).toBe(numeral);
  });
});

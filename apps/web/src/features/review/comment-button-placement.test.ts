import { describe, expect, it } from "vitest";
import { commentButtonPlacement } from "./comment-button-placement";

const rect = { top: 300, left: 100, width: 80 };

describe("commentButtonPlacement", () => {
  it("place le bouton au-dessus de la sélection à la souris", () => {
    expect(commentButtonPlacement(rect, 1000, false)).toEqual({
      mode: "floating",
      top: 1256,
      left: 140,
    });
  });

  it("ancre le bouton en bas de l'écran sur un écran tactile, loin du menu du système", () => {
    expect(commentButtonPlacement(rect, 1000, true)).toEqual({ mode: "docked" });
  });
});

import { expect, it } from "vitest";
import { commentButtonPlacement } from "./comment-button-placement";

it("place le bouton au-dessus de la sélection, défilement compris", () => {
  expect(commentButtonPlacement({ top: 300, left: 100, width: 80 }, 1000)).toEqual({
    top: 1256,
    left: 140,
  });
});

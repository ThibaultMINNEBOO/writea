const OFFSET_ABOVE_SELECTION = 44;

export type CommentButtonPlacement =
  | { mode: "floating"; top: number; left: number }
  | { mode: "docked" };

/**
 * Touch devices show their own copy/select menu right above the selection, so the button is
 * docked at the bottom of the screen there instead of floating over the selected text.
 */
export function commentButtonPlacement(
  rect: Pick<DOMRect, "top" | "left" | "width">,
  scrollY: number,
  touch: boolean,
): CommentButtonPlacement {
  if (touch) return { mode: "docked" };
  return {
    mode: "floating",
    top: rect.top + scrollY - OFFSET_ABOVE_SELECTION,
    left: rect.left + rect.width / 2,
  };
}

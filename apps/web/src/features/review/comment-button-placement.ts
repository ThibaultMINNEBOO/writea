const OFFSET_ABOVE_SELECTION = 44;

export function commentButtonPlacement(
  rect: Pick<DOMRect, "top" | "left" | "width">,
  scrollY: number,
) {
  return {
    top: rect.top + scrollY - OFFSET_ABOVE_SELECTION,
    left: rect.left + rect.width / 2,
  };
}

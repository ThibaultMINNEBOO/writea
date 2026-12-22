import { type RefObject, useCallback, useEffect, useState } from "react";
import { extendPassage, toSentences, wordAt } from "./passage";
import {
  caretFromPoint,
  linesOf,
  offsetsFromRange,
  quoteFromRange,
  rangeFromOffsets,
  type TextOffsets,
} from "./text-range";

const FINGER_TOLERANCE = 24;

export type Passage = TextOffsets & { quote: string };

function touchedWord(root: HTMLElement, x: number, y: number) {
  const caret = caretFromPoint(x, y);
  if (!caret || !root.contains(caret.node)) return null;
  const position = document.createRange();
  position.setStart(caret.node, caret.offset);
  const { start } = offsetsFromRange(root, position);
  const word = wordAt(linesOf(root), start, caret.offset === 0 ? "line-start" : "line-end");
  const rects = word && rangeFromOffsets(root, word)?.getClientRects();
  const reached = [...(rects ?? [])].some(
    (rect) =>
      x >= rect.left - FINGER_TOLERANCE &&
      x <= rect.right + FINGER_TOLERANCE &&
      y >= rect.top - FINGER_TOLERANCE &&
      y <= rect.bottom + FINGER_TOLERANCE,
  );
  return reached ? word : null;
}

/** On touch screens, a passage is picked by tapping its first word, then its last one. */
export function useTouchPassage(rootRef: RefObject<HTMLElement | null>, enabled: boolean) {
  const [passage, setPassage] = useState<Passage | null>(null);

  const select = useCallback(
    (offsets: TextOffsets) => {
      const range = rootRef.current && rangeFromOffsets(rootRef.current, offsets);
      if (range) setPassage({ ...offsets, quote: quoteFromRange(range) });
    },
    [rootRef],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;
    let dismissingSelection = false;

    function handlePointerDown() {
      dismissingSelection = window.getSelection()?.isCollapsed === false;
    }

    function handleClick(event: MouseEvent) {
      if (!root || dismissingSelection || window.getSelection()?.isCollapsed === false) return;
      if (event.target instanceof Element && event.target.closest("a")) return;
      const word = touchedWord(root, event.clientX, event.clientY);
      if (!word) return;
      event.preventDefault();
      select(extendPassage(passage, word));
    }

    root.addEventListener("pointerdown", handlePointerDown);
    root.addEventListener("click", handleClick);
    return () => {
      root.removeEventListener("pointerdown", handlePointerDown);
      root.removeEventListener("click", handleClick);
    };
  }, [rootRef, enabled, passage, select]);

  useEffect(() => {
    const range = passage && rootRef.current && rangeFromOffsets(rootRef.current, passage);
    if (!range || !("highlights" in CSS)) return;
    CSS.highlights.set("review-passage", new Highlight(range));
    return () => {
      CSS.highlights.delete("review-passage");
    };
  }, [rootRef, passage]);

  const expandToSentence = () => {
    if (passage && rootRef.current) select(toSentences(linesOf(rootRef.current), passage));
  };

  return { passage, setPassage, expandToSentence };
}

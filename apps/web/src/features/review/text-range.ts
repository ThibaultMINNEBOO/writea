import type { Line } from "./passage";

export type TextOffsets = { start: number; end: number };

export function offsetsFromRange(root: Node, range: Range): TextOffsets {
  const prefix = document.createRange();
  prefix.selectNodeContents(root);
  prefix.setEnd(range.startContainer, range.startOffset);
  const start = prefix.toString().length;
  return { start, end: start + range.toString().length };
}

/** `Range.toString()` drops `<br>`, which would glue the words around a line break together. */
export function quoteFromRange(range: Range): string {
  const fragment = range.cloneContents();
  for (const lineBreak of fragment.querySelectorAll("br")) lineBreak.replaceWith("\n");
  return fragment.textContent.trim();
}

export function linesOf(root: Node): Line[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  const lines: Line[] = [{ start: 0, text: "" }];
  let position = 0;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeName === "BR") lines.push({ start: position, text: "" });
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const [head = "", ...rest] = (node.textContent ?? "").split("\n");
    const current = lines.at(-1);
    if (current) current.text += head;
    position += head.length;
    for (const text of rest) {
      position += 1;
      lines.push({ start: position, text });
      position += text.length;
    }
  }
  return lines;
}

type Caret = { node: Node; offset: number };

export function caretFromPoint(x: number, y: number): Caret | null {
  if ("caretPositionFromPoint" in document) {
    const caret = document.caretPositionFromPoint(x, y);
    return caret && { node: caret.offsetNode, offset: caret.offset };
  }
  const range = (document as Document).caretRangeFromPoint(x, y);
  return range && { node: range.startContainer, offset: range.startOffset };
}

export function rangeFromOffsets(root: Node, { start, end }: TextOffsets): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let position = 0;
  let started = false;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const length = node.textContent?.length ?? 0;
    if (!started && start <= position + length) {
      range.setStart(node, start - position);
      started = true;
    }
    if (started && end <= position + length) {
      range.setEnd(node, end - position);
      return range;
    }
    position += length;
  }
  return null;
}

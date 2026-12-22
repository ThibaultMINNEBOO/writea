import type { TextOffsets } from "./text-range";

export type Line = { start: number; text: string };

const WORD = /[\p{L}\p{M}\p{N}]+(?:['’‑-][\p{L}\p{M}\p{N}]+)*/gu;

/** A lowercase letter after the punctuation means the sentence goes on: « Quoi ! dit-elle. » */
const SENTENCE_END = /[.!?…]+(?:\s*[»”")])*(?:\s+|$)(?![\p{Ll}\s])/gu;

const lineAt = (lines: Line[], offset: number) =>
  lines.findLast((line) => line.start <= offset && line.text.trim() !== "");

const distance = (offset: number, { start, end }: TextOffsets) =>
  Math.max(start - offset, offset - end, 0);

/** The end of a line and the start of the next share an offset: `side` tells which one was touched. */
export function wordAt(
  lines: Line[],
  offset: number,
  side: "line-start" | "line-end",
): TextOffsets | null {
  const containing = lines.filter(
    ({ start, text }) => text.trim() && start <= offset && offset <= start + text.length,
  );
  const line = side === "line-start" ? containing.at(-1) : containing.at(0);
  if (!line) return null;
  const words = [...line.text.matchAll(WORD)].map((match) => ({
    start: line.start + match.index,
    end: line.start + match.index + match[0].length,
  }));
  return words.reduce<TextOffsets | null>(
    (best, word) => (!best || distance(offset, word) < distance(offset, best) ? word : best),
    null,
  );
}

export function extendPassage(passage: TextOffsets | null, word: TextOffsets): TextOffsets {
  if (!passage) return word;
  return word.start < passage.start
    ? { start: word.start, end: passage.end }
    : { start: passage.start, end: word.end };
}

function sentenceAt(line: Line, offset: number): TextOffsets {
  let start = line.start;
  for (const match of line.text.matchAll(SENTENCE_END)) {
    const next = line.start + match.index + match[0].length;
    if (offset < next) return { start, end: line.start + match.index + match[0].trimEnd().length };
    start = next;
  }
  return { start, end: line.start + line.text.trimEnd().length };
}

export function toSentences(lines: Line[], passage: TextOffsets): TextOffsets {
  const lastCharacter = passage.end - 1;
  const firstLine = lineAt(lines, passage.start);
  const lastLine = lineAt(lines, lastCharacter);
  if (!firstLine || !lastLine) return passage;
  return {
    start: sentenceAt(firstLine, passage.start).start,
    end: Math.max(sentenceAt(lastLine, lastCharacter).end, passage.end),
  };
}

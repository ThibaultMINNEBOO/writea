import { toSentences } from "@/features/review/passage";

const BLOCK_MARKER = /^\s*(?:#{1,6}\s+|>\s?|[*+-]\s+|\d+\.\s+)/;
const INLINE_MARKERS = /[*_~`]+/g;
const HAS_TEXT = /[\p{L}\p{N}]/u;

export function lastSentence(markdown: string): string | null {
  const text = markdown
    .split("\n")
    .map((line) => line.replace(BLOCK_MARKER, "").replace(INLINE_MARKERS, "").trim())
    .findLast((line) => HAS_TEXT.test(line));
  if (!text) return null;
  const { start, end } = toSentences([{ start: 0, text }], {
    start: text.length - 1,
    end: text.length,
  });
  return text.slice(start, end);
}

export function latestChapter<T extends { updatedAt: string }>(chapters: T[]): T | undefined {
  return chapters.reduce<T | undefined>(
    (latest, chapter) => (!latest || chapter.updatedAt > latest.updatedAt ? chapter : latest),
    undefined,
  );
}

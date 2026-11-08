const ELISION = /^(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu|quoiqu)['’]/i;
const EDGE_PUNCTUATION = /^[\s«»"“”'’()[\]—–.,;:!?…]+|[\s«»"“”'’()[\]—–.,;:!?…]+$/g;
const PARAGRAPH_BREAK = /\n[ \t]*\n/g;

function paragraphBounds(text: string, from: number, to: number) {
  let start = 0;
  let end = text.length;
  for (const match of text.matchAll(PARAGRAPH_BREAK)) {
    const breakStart = match.index;
    const breakEnd = breakStart + match[0].length;
    if (breakEnd <= from) start = breakEnd;
    else if (breakStart >= to) {
      end = breakStart;
      break;
    }
  }
  return { start, end };
}

/** The word to look up (without elided article or edge punctuation) and its paragraph. */
export function wordContext(text: string, from: number, to: number, max = 600) {
  const word = text.slice(from, to).replace(EDGE_PUNCTUATION, "").replace(ELISION, "");
  const { start, end } = paragraphBounds(text, from, to);
  if (end - start <= max) return { word, context: text.slice(start, end).trim() };

  const center = Math.floor((from + to) / 2);
  const windowStart = Math.min(Math.max(start, center - Math.floor(max / 2)), end - max);
  return { word, context: text.slice(windowStart, windowStart + max).trim() };
}

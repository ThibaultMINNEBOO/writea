import type { DictionaryEntry, SynonymSuggestions } from "./queries";

/** Dictionary results on the AI's lemma when it knows them, otherwise on the searched word. */
export function pickDictionary(
  word: string,
  ai: Pick<SynonymSuggestions, "lemma" | "dictionary"> | undefined,
  quick: DictionaryEntry[],
) {
  if (ai?.lemma && ai.dictionary.length > 0) return { entries: ai.dictionary, lookedUp: ai.lemma };
  return { entries: quick, lookedUp: word };
}

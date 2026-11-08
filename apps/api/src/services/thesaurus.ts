import { normalizeWord } from "@writea/shared/text";
import { inArray } from "drizzle-orm";
import type { Database } from "../db/client";
import { thesaurus } from "../db/schema";

export type ThesaurusEntry = {
  word: string;
  meanings: { id: number; partOfSpeech: string | null; synonyms: string[] }[];
};

const singular = (key: string) => (/[sx]$/.test(key) && key.length > 3 ? key.slice(0, -1) : key);

export async function lookupThesaurus(db: Database, word: string): Promise<ThesaurusEntry[]> {
  const key = normalizeWord(word);
  const rows = await db
    .select()
    .from(thesaurus)
    .where(inArray(thesaurus.key, [...new Set([key, singular(key)])]))
    .limit(50);

  const entries = new Map<string, ThesaurusEntry>();
  for (const row of rows) {
    const entry = entries.get(row.word) ?? { word: row.word, meanings: [] };
    entry.meanings.push({ id: row.id, partOfSpeech: row.partOfSpeech, synonyms: row.synonyms });
    entries.set(row.word, entry);
  }

  const lowered = word.trim().toLocaleLowerCase("fr");
  const isExact = (entry: ThesaurusEntry) => entry.word.toLocaleLowerCase("fr") === lowered;
  return [...entries.values()].sort((a, b) => Number(isExact(b)) - Number(isExact(a)));
}

import { useQuery } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api, unwrap } from "@/lib/api";

export type SynonymSuggestions = InferResponseType<typeof api.synonyms.$post, 200>;
export type DictionaryEntry = SynonymSuggestions["dictionary"][number];

const normalized = (word: string) => word.toLocaleLowerCase("fr");

/** Contextual suggestions from the AI; never persisted on the device. */
export const useSynonyms = (word: string, context: string) =>
  useQuery({
    queryKey: ["synonyms", normalized(word), context],
    queryFn: () => unwrap(api.synonyms.$post({ json: { word, context } })),
    enabled: word.length > 0,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

/** Instant dictionary lookup, kept on the device for offline use. */
export const useDictionary = (word: string) =>
  useQuery({
    queryKey: ["thesaurus", normalized(word)],
    queryFn: () => unwrap(api.thesaurus.$get({ query: { q: word } })),
    enabled: word.length > 0,
    staleTime: Number.POSITIVE_INFINITY,
  });

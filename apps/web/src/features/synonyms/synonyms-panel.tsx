import { type FormEvent, useEffect, useRef, useState } from "react";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { OfflineUnavailable } from "@/features/offline/offline-unavailable";
import { quoted } from "@/lib/format";
import { ContextSuggestions } from "./context-suggestions";
import { DictionaryResults } from "./dictionary-results";
import { pickDictionary } from "./pick-dictionary";
import { type SynonymSuggestions, useDictionary, useSynonyms } from "./queries";

type Props = {
  initialTerm: string;
  initialContext: string;
  onPick(synonym: string): void;
};

const fallbackMessages: Record<NonNullable<SynonymSuggestions["fallbackReason"]>, string> = {
  quota: "Vous avez utilisé toutes les suggestions de l'IA du jour : voici le dictionnaire.",
  unavailable: "L'IA est injoignable pour le moment : voici le dictionnaire.",
  invalid: "L'IA n'a pas su répondre pour ce mot : voici le dictionnaire.",
};

function SectionTitle({ children }: { children: string }) {
  return <h3 className="text-[15px] leading-snug font-semibold">{children}</h3>;
}

export function SynonymsPanel({ initialTerm, initialContext, onPick }: Props) {
  const [input, setInput] = useState(initialTerm);
  const [search, setSearch] = useState({ word: initialTerm.trim(), context: initialContext });
  const ai = useSynonyms(search.word, search.context);
  const quickDictionary = useDictionary(search.word);

  const dictionary = pickDictionary(search.word, ai.data, quickDictionary.data?.entries ?? []);
  const lemma = ai.data?.lemma;
  const lemmaDiffers =
    Boolean(lemma) && lemma?.toLocaleLowerCase("fr") !== search.word.toLocaleLowerCase("fr");
  const aiUnreachable = ai.isError || (!ai.data && ai.fetchStatus === "paused");
  const nothingOffline = aiUnreachable && !quickDictionary.data;

  const sectionRef = useRef<HTMLElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a lookup from the text mounts a new panel
  useEffect(() => {
    if (initialTerm) sectionRef.current?.scrollIntoView({ block: "start" });
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch({ word: input.trim(), context: "" });
  }

  return (
    <section ref={sectionRef} aria-label="Synonymes" className="flex scroll-mt-5 flex-col gap-4">
      <form onSubmit={handleSubmit}>
        <Field>
          <FieldLabel htmlFor="synonym-term">Synonymes d'un mot</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="synonym-term"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              autoCapitalize="none"
            />
            <InputGroupButton type="submit">Chercher</InputGroupButton>
          </InputGroup>
        </Field>
      </form>

      {!search.word && (
        <p className="text-[15px] text-muted-foreground pointer-coarse:hidden">
          Dans le chapitre, placez le curseur sur un mot et appuyez sur{" "}
          <kbd className="font-mono text-foreground">⌘⇧S</kbd> : les synonymes tiendront compte de
          la phrase.
        </p>
      )}

      {search.word && nothingOffline && (
        <OfflineUnavailable
          title="Synonymes indisponibles hors ligne"
          description="Seuls les mots déjà recherchés sur cet appareil sont disponibles sans réseau."
        />
      )}

      {search.word && !nothingOffline && (
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <SectionTitle>
              {search.context ? "Dans votre phrase" : "Suggestions de l'IA"}
            </SectionTitle>
            {ai.isFetching && !ai.data && (
              <div className="flex flex-col gap-2" role="status">
                <span className="sr-only">Recherche de synonymes adaptés à votre phrase…</span>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-14 w-full" />
              </div>
            )}
            {ai.data?.source === "ai" && (
              <ContextSuggestions suggestions={ai.data} onPick={onPick} />
            )}
            {ai.data?.fallbackReason && (
              <p className="text-[15px] text-muted-foreground">
                {fallbackMessages[ai.data.fallbackReason]}
              </p>
            )}
            {aiUnreachable && (
              <p className="text-[15px] text-muted-foreground">
                L'IA est injoignable pour le moment : voici le dictionnaire.
              </p>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle>
              {dictionary.lookedUp !== search.word.toLowerCase()
                ? `Dictionnaire : ${dictionary.lookedUp}`
                : "Dictionnaire"}
            </SectionTitle>
            {quickDictionary.isFetching && !quickDictionary.data && (
              <Skeleton className="h-14 w-full" />
            )}
            {dictionary.entries.length > 0 && (
              <DictionaryResults entries={dictionary.entries} onPick={onPick} />
            )}
            {dictionary.entries.length === 0 && !quickDictionary.isFetching && !ai.isFetching && (
              <Empty className="py-4">
                <EmptyHeader>
                  <EmptyTitle>Aucun résultat dans le dictionnaire</EmptyTitle>
                  <EmptyDescription>
                    {lemmaDiffers
                      ? `Le dictionnaire ne connaît ni ${quoted(search.word)} ni ${quoted(lemma)}.`
                      : `Le dictionnaire ne connaît pas ${quoted(search.word)}.`}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </section>
        </div>
      )}
    </section>
  );
}

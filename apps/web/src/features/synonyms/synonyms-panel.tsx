import { SearchIcon, SparklesIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { OfflineUnavailable } from "@/features/offline/offline-unavailable";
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
  quota: "Limite quotidienne de suggestions IA atteinte : voici le dictionnaire.",
  unavailable: "Suggestions IA indisponibles pour le moment : voici le dictionnaire.",
  invalid: "L'IA n'a pas su répondre pour ce mot : voici le dictionnaire.",
};

function SectionTitle({ children }: { children: string }) {
  return (
    <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
      {children}
    </h3>
  );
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch({ word: input.trim(), context: "" });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form onSubmit={handleSubmit}>
        <InputGroup>
          <InputGroupInput
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Chercher un synonyme…"
            aria-label="Mot à rechercher"
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
      </form>

      {!search.word && (
        <p className="text-sm text-muted-foreground">
          Placez le curseur sur un mot puis appuyez sur <kbd className="font-mono">⌘⇧S</kbd> : les
          synonymes tiendront compte de votre phrase. Vous pouvez aussi saisir un terme ci-dessus.
        </p>
      )}

      {search.word && nothingOffline && (
        <OfflineUnavailable
          title="Synonymes indisponibles hors ligne"
          description="Seuls les mots déjà recherchés sur cet appareil sont disponibles sans réseau."
        />
      )}

      {search.word && !nothingOffline && (
        <div className="flex min-h-0 flex-col gap-6 overflow-y-auto pb-4">
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-1.5">
              <SparklesIcon className="size-3.5 text-primary" />
              <SectionTitle>Dans ce contexte</SectionTitle>
            </div>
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
              <p className="text-sm text-muted-foreground">
                {fallbackMessages[ai.data.fallbackReason]}
              </p>
            )}
            {aiUnreachable && (
              <p className="text-sm text-muted-foreground">
                Suggestions IA indisponibles hors ligne : voici le dictionnaire.
              </p>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle>
              {dictionary.lookedUp !== search.word
                ? `Dictionnaire · ${dictionary.lookedUp}`
                : "Dictionnaire"}
            </SectionTitle>
            {quickDictionary.isFetching && !quickDictionary.data && (
              <Skeleton className="h-14 w-full" />
            )}
            {dictionary.entries.length > 0 && (
              <DictionaryResults entries={dictionary.entries} onPick={onPick} />
            )}
            {dictionary.entries.length === 0 && !quickDictionary.isFetching && !ai.isFetching && (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyTitle>Aucun résultat dans le dictionnaire</EmptyTitle>
                  <EmptyDescription>
                    {lemmaDiffers
                      ? `Le dictionnaire ne connaît ni « ${search.word} » ni « ${lemma} ».`
                      : `Le dictionnaire ne connaît pas « ${search.word} ».`}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

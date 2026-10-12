import { Button } from "@/components/ui/button";
import type { DictionaryEntry } from "./queries";

type Props = { entries: DictionaryEntry[]; onPick(synonym: string): void };

export function DictionaryResults({ entries, onPick }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {entries.map((entry) =>
        entry.meanings.map((meaning) => (
          <section key={meaning.id} className="flex flex-col gap-2">
            <h4 className="text-sm">
              <span className="font-heading font-semibold">{entry.word}</span>
              {meaning.partOfSpeech && (
                <span className="ml-2 text-xs text-muted-foreground italic">
                  {meaning.partOfSpeech}
                </span>
              )}
            </h4>
            <ul className="flex flex-wrap gap-1.5">
              {meaning.synonyms.map((synonym) => (
                <li key={synonym}>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => onPick(synonym)}
                    title={`Remplacer par « ${synonym} »`}
                  >
                    {synonym}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )),
      )}
    </div>
  );
}

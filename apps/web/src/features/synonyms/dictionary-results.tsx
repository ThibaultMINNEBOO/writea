import { Button } from "@/components/ui/button";
import { quoted } from "@/lib/format";
import type { DictionaryEntry } from "./queries";

type Props = { entries: DictionaryEntry[]; onPick(synonym: string): void };

export function DictionaryResults({ entries, onPick }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {entries.map((entry) =>
        entry.meanings.map((meaning) => (
          <section key={meaning.id} className="flex flex-col gap-1">
            <h4 className="text-[15px]">
              <span className="font-semibold">{entry.word}</span>
              {meaning.partOfSpeech && (
                <span className="ml-2 text-[13px] text-muted-foreground italic">
                  {meaning.partOfSpeech}
                </span>
              )}
            </h4>
            <ul className="flex flex-wrap gap-x-4">
              {meaning.synonyms.map((synonym) => (
                <li key={synonym}>
                  <Button
                    variant="word"
                    size="word"
                    onClick={() => onPick(synonym)}
                    title={`Remplacer par ${quoted(synonym)}`}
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

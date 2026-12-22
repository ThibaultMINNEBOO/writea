import { Button } from "@/components/ui/button";
import { quoted } from "@/lib/format";
import type { SynonymSuggestions } from "./queries";

type Props = { suggestions: SynonymSuggestions; onPick(synonym: string): void };

export function ContextSuggestions({ suggestions, onPick }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {suggestions.sense && (
        <p className="text-[15px] text-muted-foreground">
          Sens retenu : <span className="text-foreground italic">{suggestions.sense}</span>
        </p>
      )}
      {suggestions.groups.map((group) => (
        <section key={group.label} className="flex flex-col gap-1">
          {group.label && (
            <h4 className="text-[15px] font-semibold first-letter:uppercase">{group.label}</h4>
          )}
          <ul className="flex flex-wrap gap-x-4">
            {group.suggestions.map((suggestion) => (
              <li key={suggestion.text}>
                <Button
                  variant="word"
                  size="word"
                  onClick={() => onPick(suggestion.text)}
                  title={`Remplacer par ${quoted(suggestion.text)}`}
                >
                  {suggestion.text}
                  {suggestion.register && suggestion.register !== "courant" && (
                    <span className="text-xs text-muted-foreground italic">
                      {suggestion.register}
                    </span>
                  )}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

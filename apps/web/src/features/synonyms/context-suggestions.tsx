import { Button } from "@/components/ui/button";
import type { SynonymSuggestions } from "./queries";

type Props = { suggestions: SynonymSuggestions; onPick(synonym: string): void };

export function ContextSuggestions({ suggestions, onPick }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {suggestions.sense && (
        <p className="text-sm text-muted-foreground">
          Sens dans la phrase : <span className="text-foreground italic">{suggestions.sense}</span>
        </p>
      )}
      {suggestions.groups.map((group) => (
        <section key={group.label} className="flex flex-col gap-2">
          {group.label && <h4 className="text-sm font-medium">{group.label}</h4>}
          <ul className="flex flex-wrap gap-1.5">
            {group.suggestions.map((suggestion) => (
              <li key={suggestion.text}>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => onPick(suggestion.text)}
                  title={`Remplacer par « ${suggestion.text} »`}
                >
                  {suggestion.text}
                  {suggestion.register && suggestion.register !== "courant" && (
                    <span className="text-[0.65rem] text-muted-foreground italic">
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

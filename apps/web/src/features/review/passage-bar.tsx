import { QUOTE_MAX_LENGTH } from "@writea/shared/schemas";
import { MessageSquarePlusIcon, XIcon } from "lucide-react";
import type { PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { quoted } from "@/lib/format";

type Props = {
  quote: string;
  onExpand(): void;
  onClear(): void;
  onComment(): void;
};

function hintFor(quote: string) {
  if (quote.length > QUOTE_MAX_LENGTH)
    return "Passage trop long. Touchez un mot plus proche du début.";
  return /\s/.test(quote)
    ? "Touchez un autre mot pour changer la fin."
    : "Touchez le dernier mot du passage.";
}

export function PassageBar({ quote, onExpand, onClear, onComment }: Props) {
  const tooLong = quote.length > QUOTE_MAX_LENGTH;

  /** Reacts on press: with a native selection open, the first tap only dismisses the system menu. */
  function handlePress(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    onComment();
  }

  return (
    <section
      aria-label="Passage choisi"
      className="frame fixed inset-x-0 bottom-0 z-20 rounded-t-2xl px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg"
    >
      <div className="mx-auto flex max-w-lg flex-col gap-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="line-clamp-2 font-serif text-lg leading-snug italic">{quoted(quote)}</p>
            <p className="text-[13px] text-muted-foreground">{hintFor(quote)}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Effacer le passage" onClick={onClear}>
            <XIcon aria-hidden />
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onExpand}>
            Toute la phrase
          </Button>
          <Button
            className="flex-1"
            disabled={tooLong}
            onPointerDown={handlePress}
            onClick={onComment}
          >
            <MessageSquarePlusIcon aria-hidden />
            Commenter
          </Button>
        </div>
      </div>
    </section>
  );
}

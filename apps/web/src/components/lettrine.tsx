import { lettrine } from "@/lib/lettrine";
import { cn } from "@/lib/utils";

export function Lettrine({ text, className }: { text: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "framed grid shrink-0 place-items-center rounded-sm bg-crimson-hover font-heading font-bold text-parchment select-none",
        className,
      )}
    >
      {lettrine(text)}
    </span>
  );
}

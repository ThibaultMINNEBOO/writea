import { Link } from "react-router";
import type { ChapterSummary } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  workId: string;
  chapters: Pick<ChapterSummary, "id" | "title" | "wordCount">[];
  currentId?: string;
  className?: string;
};

/** Keeps empty and very short chapters visible next to long ones. */
const MIN_SHARE = 0.02;

export function BookSpine({ workId, chapters, currentId, className }: Props) {
  if (chapters.length < 2) return null;
  const total = chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0);
  const minimum = Math.max(1, total * MIN_SHARE);

  return (
    <nav
      aria-label="Chapitres, à l'échelle de leur longueur"
      className={cn("flex gap-0.5", className)}
    >
      {chapters.map((chapter) => {
        const label = `${chapter.title}, ${pluralize(chapter.wordCount, "mot")}`;
        return (
          <Link
            key={chapter.id}
            to={`/oeuvres/${workId}/chapitres/${chapter.id}`}
            aria-label={label}
            aria-current={chapter.id === currentId ? "page" : undefined}
            title={label}
            className="group flex h-11 min-w-0 basis-0 items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ flexGrow: Math.max(minimum, chapter.wordCount) }}
          >
            <span className="h-2 w-full rounded-[2px] bg-spine transition-colors duration-150 group-hover:bg-foreground group-aria-[current=page]:h-3.5 group-aria-[current=page]:bg-primary" />
          </Link>
        );
      })}
    </nav>
  );
}

import { Link } from "react-router";
import { Lettrine } from "@/components/lettrine";
import type { WorkSummary } from "@/lib/api";
import { formatRelative, pluralize } from "@/lib/format";
import { WorkActions } from "./work-actions";

export function WorkRow({ work }: { work: WorkSummary }) {
  return (
    <li className="relative flex items-center gap-4 border-b px-2 py-3 transition-colors duration-300 hover:bg-accent has-[a:focus-visible]:bg-accent sm:px-4">
      <Lettrine text={work.title} className="size-12 text-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-x-6 sm:flex-row sm:items-baseline">
        <h3 className="min-w-0 flex-1 text-lg leading-snug font-medium">
          <Link to={`/oeuvres/${work.id}`} className="break-words after:absolute after:inset-0">
            {work.title}
          </Link>
        </h3>
        <p className="shrink-0 text-sm text-muted-foreground">
          {pluralize(work.chapterCount, "chapitre")}, {pluralize(work.wordCount, "mot")}
        </p>
        <p className="shrink-0 text-sm text-muted-foreground sm:w-28 sm:text-right">
          {formatRelative(work.updatedAt)}
        </p>
      </div>
      <WorkActions work={work} />
    </li>
  );
}

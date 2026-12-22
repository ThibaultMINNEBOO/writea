import { Link } from "react-router";
import type { WorkSummary } from "@/lib/api";
import { formatRelative, pluralize } from "@/lib/format";
import { WorkActions } from "./work-actions";

export function WorkRow({ work }: { work: WorkSummary }) {
  return (
    <li className="relative flex items-center gap-4 border-b py-4 transition-colors duration-150 hover:bg-accent has-[a:focus-visible]:bg-accent sm:px-3">
      <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-baseline">
        <h3 className="min-w-0 flex-1 font-heading text-[22px] leading-snug">
          <Link to={`/oeuvres/${work.id}`} className="break-words after:absolute after:inset-0">
            {work.title}
          </Link>
        </h3>
        <p className="shrink-0 text-muted-foreground">
          {pluralize(work.chapterCount, "chapitre")}, {pluralize(work.wordCount, "mot")}
        </p>
        <p className="shrink-0 text-muted-foreground sm:w-36 sm:text-right">
          {formatRelative(work.updatedAt)}
        </p>
      </div>
      <WorkActions work={work} />
    </li>
  );
}

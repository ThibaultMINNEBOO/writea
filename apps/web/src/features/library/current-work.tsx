import { Link } from "react-router";
import { Lettrine } from "@/components/lettrine";
import { Button } from "@/components/ui/button";
import type { WorkSummary } from "@/lib/api";
import { formatRelative, pluralize } from "@/lib/format";
import { WorkActions } from "./work-actions";

export function CurrentWork({ work }: { work: WorkSummary }) {
  return (
    <article className="mt-8 flex flex-col gap-5 rounded-md border border-t-2 border-t-gilt bg-card p-5 shadow-sm sm:flex-row sm:gap-8 sm:p-8">
      <Lettrine text={work.title} className="size-20 text-4xl sm:h-48 sm:w-36 sm:text-7xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-3">
          <h2 className="min-w-0 flex-1 font-heading text-2xl leading-tight font-semibold break-words sm:text-[32px]">
            {work.title}
          </h2>
          <WorkActions work={work} />
        </div>
        <p className="text-lg text-muted-foreground italic">
          {work.subtitle ? `${work.subtitle}, ` : ""}par {work.author}
        </p>
        <p className="text-muted-foreground">
          {pluralize(work.chapterCount, "chapitre")}, {pluralize(work.wordCount, "mot")}. Modifiée{" "}
          {formatRelative(work.updatedAt)}.
        </p>
        <div className="mt-auto pt-4">
          <Button size="lg" className="w-full sm:w-auto" asChild>
            <Link to={`/oeuvres/${work.id}`}>Reprendre l'écriture</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

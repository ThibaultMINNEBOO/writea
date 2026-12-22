import { Link } from "react-router";
import { BookSpine } from "@/components/book-spine";
import { Button } from "@/components/ui/button";
import { useChapter, useWork } from "@/features/workspace/queries";
import type { WorkSummary } from "@/lib/api";
import { formatRelative, pluralize, quoted } from "@/lib/format";
import { lastSentence, latestChapter } from "./resume";
import { WorkActions } from "./work-actions";

function LastSentence({ chapterId }: { chapterId: string }) {
  const { data: chapter } = useChapter(chapterId);
  const sentence = chapter && lastSentence(chapter.content);
  if (!sentence) return null;

  return (
    <blockquote className="line-clamp-4 max-w-[34em] font-serif text-xl leading-relaxed break-words italic sm:text-2xl sm:leading-relaxed">
      {sentence}
    </blockquote>
  );
}

export function CurrentWork({ work }: { work: WorkSummary }) {
  const { data: detail } = useWork(work.id);
  const chapter = detail && latestChapter(detail.chapters);

  return (
    <article className="paper flex flex-col gap-8 rounded-2xl p-6 sm:p-10 lg:p-14">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <h2 className="min-w-0 flex-1 font-heading text-4xl leading-[1.08] text-balance break-words sm:text-5xl lg:text-6xl">
            {work.title}
          </h2>
          <WorkActions work={work} />
        </div>
        <p className="text-muted-foreground">
          {work.subtitle ? `${work.subtitle}, ` : ""}par {work.author}
        </p>
        <p className="text-muted-foreground">
          {pluralize(work.chapterCount, "chapitre")}, {pluralize(work.wordCount, "mot")}. Modifiée{" "}
          {formatRelative(work.updatedAt)}.
        </p>
      </div>
      {chapter && <LastSentence chapterId={chapter.id} />}
      <Button size="lg" className="max-w-full self-start" asChild>
        <Link to={`/oeuvres/${work.id}${chapter ? `/chapitres/${chapter.id}` : ""}`}>
          <span className="truncate">
            {chapter ? `Reprendre ${quoted(chapter.title)}` : "Reprendre l'écriture"}
          </span>
        </Link>
      </Button>
      {detail && <BookSpine workId={work.id} chapters={detail.chapters} currentId={chapter?.id} />}
    </article>
  );
}

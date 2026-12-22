import { type KeyboardEvent, useState } from "react";
import { useUpdateChapter } from "@/features/workspace/queries";
import type { Chapter } from "@/lib/api";

export function ChapterTitle({ chapter, workId }: { chapter: Chapter; workId: string }) {
  const [title, setTitle] = useState(chapter.title);
  const updateChapter = useUpdateChapter(workId);

  function commit() {
    const next = title.trim();
    if (!next) return setTitle(chapter.title);
    if (next !== chapter.title) updateChapter.mutate({ id: chapter.id, title: next });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") event.currentTarget.blur();
    if (event.key === "Escape") {
      setTitle(chapter.title);
      event.currentTarget.blur();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[42rem] px-5 pt-6 sm:px-6 sm:pt-10">
      <input
        aria-label="Titre du chapitre"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        className="rule-double w-full bg-transparent pb-3 font-heading text-[28px] leading-tight font-bold outline-none placeholder:text-muted-foreground focus-visible:border-solid focus-visible:border-gilt sm:text-[32px]"
        placeholder="Titre du chapitre"
      />
    </div>
  );
}

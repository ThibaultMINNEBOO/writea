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

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      setTitle(chapter.title);
      event.currentTarget.blur();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[42rem] px-5 pt-6 sm:px-6 sm:pt-12">
      <div className="grid font-heading text-[32px] leading-[1.15] break-words *:[grid-area:1/1] sm:text-[44px]">
        {/* The hidden copy gives the field the height of a title that wraps. */}
        <span aria-hidden className="invisible border-b-2 pb-1 whitespace-pre-wrap">
          {title || " "}
        </span>
        <textarea
          aria-label="Titre du chapitre"
          rows={1}
          value={title}
          onChange={(event) => setTitle(event.target.value.replaceAll("\n", " "))}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          className="w-full resize-none overflow-hidden border-b-2 border-transparent bg-transparent pb-1 outline-none placeholder:text-muted-foreground focus-visible:border-primary"
          placeholder="Titre du chapitre"
        />
      </div>
    </div>
  );
}

import { CheckIcon, LocateFixedIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { LoadError } from "@/components/load-error";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { OfflineUnavailable } from "@/features/offline/offline-unavailable";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { formatRelative, quoted } from "@/lib/format";
import { scrollBehavior } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useChapterComments, useResolveComment } from "./queries";

type Filter = "open" | "all";

/** A new object for every selection, so choosing the same remark again brings it back into view. */
export type ActiveComment = { id: string };

type Props = {
  chapterId: string;
  active: ActiveComment | null;
  onReveal(id: string): void;
};

export function ReviewsPanel({ chapterId, active, onReveal }: Props) {
  const {
    data: comments,
    isPending,
    isError,
    fetchStatus,
    refetch,
  } = useChapterComments(chapterId);
  const online = useOnlineStatus();
  const resolve = useResolveComment(chapterId);
  const [filter, setFilter] = useState<Filter>("open");
  const visible = comments?.filter((comment) => filter === "all" || !comment.resolvedAt) ?? [];

  useEffect(() => {
    if (active)
      document
        .getElementById(`comment-${active.id}`)
        ?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  }, [active]);

  return (
    <section aria-labelledby="remarks-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="remarks-title" className="text-[15px] font-semibold text-remark">
          Remarques de lecture
        </h2>
        {comments && comments.length > 0 && (
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            aria-label="Commentaires affichés"
            value={filter}
            onValueChange={(value) => (value === "open" || value === "all") && setFilter(value)}
          >
            <ToggleGroupItem value="open">À traiter</ToggleGroupItem>
            <ToggleGroupItem value="all">Tous</ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>

      {!comments && fetchStatus === "paused" && (
        <OfflineUnavailable title="Relectures indisponibles hors ligne" />
      )}
      {isError && !comments && (
        <LoadError
          title="Les commentaires n'ont pas pu être chargés"
          onRetry={() => void refetch()}
        />
      )}
      {isPending && fetchStatus !== "paused" && (
        <div role="status">
          <span className="sr-only">Chargement des commentaires</span>
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {comments && visible.length === 0 && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>
              {comments.length === 0 ? "Aucun commentaire" : "Tout est traité"}
            </EmptyTitle>
            <EmptyDescription>
              {comments.length === 0
                ? "Gardez une version du chapitre dans l'onglet Versions, puis envoyez son lien à un relecteur."
                : "Les commentaires déjà traités restent visibles avec le filtre « Tous »."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {visible.length > 0 && (
        <ol className="flex flex-col gap-1 border-t pt-1">
          {visible.map((comment) => (
            <li
              key={comment.id}
              id={`comment-${comment.id}`}
              className={cn(
                "-mx-3 flex scroll-my-5 flex-col gap-2 rounded-lg px-3 py-4",
                active?.id === comment.id && "bg-remark-soft",
              )}
            >
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-base font-semibold">{comment.reviewerName}</span>
                <span className="text-[13px] text-muted-foreground">
                  {formatRelative(comment.createdAt)}
                </span>
              </p>
              {comment.quote &&
                (comment.resolvedAt ? (
                  <blockquote className="line-clamp-3 font-serif text-base text-muted-foreground italic">
                    {quoted(comment.quote)}
                  </blockquote>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReveal(comment.id)}
                    title="Aller au passage dans le texte"
                    className="flex items-start gap-2 rounded-md text-left font-serif text-base italic underline decoration-remark decoration-2 underline-offset-4 transition-colors duration-150 outline-none hover:text-remark focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  >
                    <span className="line-clamp-3 flex-1">{quoted(comment.quote)}</span>
                    <LocateFixedIcon aria-hidden className="mt-1 size-4 shrink-0 text-remark" />
                  </button>
                ))}
              <p className="text-[15px] break-words whitespace-pre-wrap">{comment.body}</p>
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[13px] text-muted-foreground">
                  {comment.versionLabel}
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  disabled={!online}
                  onClick={() => resolve.mutate({ id: comment.id, resolved: !comment.resolvedAt })}
                >
                  {comment.resolvedAt ? <RotateCcwIcon aria-hidden /> : <CheckIcon aria-hidden />}
                  {comment.resolvedAt ? "Rouvrir" : "Marquer traité"}
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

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

type Props = {
  chapterId: string;
  activeId: string | null;
  onReveal(id: string): void;
};

export function ReviewsPanel({ chapterId, activeId, onReveal }: Props) {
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
    if (activeId)
      document
        .getElementById(`comment-${activeId}`)
        ?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  }, [activeId]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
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
        <ol className="flex min-h-0 flex-col overflow-y-auto border-t pb-4">
          {visible.map((comment) => (
            <li
              key={comment.id}
              id={`comment-${comment.id}`}
              className={cn(
                "flex flex-col gap-2 border-b px-2 py-4",
                activeId === comment.id && "rounded-md border border-gilt bg-primary/10",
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
                  <blockquote className="line-clamp-3 text-[15px] text-muted-foreground italic">
                    {quoted(comment.quote)}
                  </blockquote>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReveal(comment.id)}
                    title="Aller au passage dans le texte"
                    className="flex items-start gap-2 rounded-md text-left text-[15px] text-muted-foreground italic transition-colors duration-300 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  >
                    <span className="line-clamp-3 flex-1">{quoted(comment.quote)}</span>
                    <LocateFixedIcon aria-hidden className="mt-1 size-4 shrink-0 text-gilt" />
                  </button>
                ))}
              <p className="text-base break-words whitespace-pre-wrap">{comment.body}</p>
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
    </div>
  );
}

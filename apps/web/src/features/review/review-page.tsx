import { MessageSquarePlusIcon } from "lucide-react";
import { type PointerEvent, useMemo, useState } from "react";
import { useParams } from "react-router";
import { LoadError } from "@/components/load-error";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePageTitle } from "@/hooks/use-page-title";
import { ApiError } from "@/lib/api";
import { formatDate, pluralize, quoted } from "@/lib/format";
import { cn } from "@/lib/utils";
import { commentButtonPlacement } from "./comment-button-placement";
import { CommentDialog, type CommentDraft } from "./comment-dialog";
import { ManuscriptView, type TextSelection } from "./manuscript-view";
import { useSharedVersion } from "./queries";

function ReviewHeader() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-6">
        <Logo linked={false} />
        <ThemeToggle />
      </div>
    </header>
  );
}

export function ReviewPage() {
  const { token = "" } = useParams();
  const { data, isPending, error, refetch } = useSharedVersion(token);
  usePageTitle(data ? `Relecture de ${data.title}` : "Relecture");
  const [selection, setSelection] = useState<TextSelection | null>(null);
  const touchScreen = useMediaQuery("(pointer: coarse)");
  const [draft, setDraft] = useState<CommentDraft | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const anchors = useMemo(
    () =>
      data?.comments.map((comment) => ({
        id: comment.id,
        start: comment.startOffset,
        end: comment.endOffset,
      })) ?? [],
    [data?.comments],
  );

  const placement = selection
    ? commentButtonPlacement(selection.rect, window.scrollY, touchScreen)
    : null;

  /** Opens the dialog on press: on touch screens the tap would otherwise clear the selection. */
  function commentSelection(event: PointerEvent<HTMLButtonElement>, current: CommentDraft) {
    event.preventDefault();
    openDraft(current);
  }

  function openDraft(next: CommentDraft) {
    setDraft(next);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  }

  if (error && !data && !(error instanceof ApiError && error.status === 404)) {
    return (
      <>
        <ReviewHeader />
        <main className="mx-auto max-w-lg px-4 py-16">
          <LoadError
            title="Le chapitre n'a pas pu être chargé"
            description="Le serveur n'a pas répondu. Le lien reste valable."
            onRetry={() => void refetch()}
          />
        </main>
      </>
    );
  }

  if (error && !data) {
    return (
      <>
        <ReviewHeader />
        <main className="mx-auto max-w-lg px-4 py-16">
          <h1 className="rule-double pb-4 font-heading text-[28px] leading-tight font-bold">
            Lien de relecture indisponible
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            L'adresse est incomplète, ou l'auteur a arrêté le partage. Demandez-lui un nouveau lien.
          </p>
        </main>
      </>
    );
  }

  return (
    <>
      <ReviewHeader />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-8 pb-28 sm:px-6 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <main className="mx-auto w-full max-w-[42rem] lg:mx-0">
          {isPending || !data ? (
            <div role="status" className="flex flex-col gap-4">
              <span className="sr-only">Chargement du chapitre</span>
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : (
            <>
              <div className="mb-10 flex flex-col gap-3">
                <p className="text-lg text-muted-foreground">
                  <cite>{data.workTitle}</cite>, par {data.author}
                </p>
                <h1 className="rule-double pb-4 font-heading text-[28px] leading-tight font-bold break-words sm:text-[40px] sm:leading-[1.15]">
                  {data.title}
                </h1>
                <p className="text-muted-foreground">
                  Version {quoted(data.label)} du {formatDate(data.createdAt)},{" "}
                  {pluralize(data.wordCount, "mot")}
                </p>
                <p>Sélectionnez un passage pour le commenter. L'auteur recevra vos remarques.</p>
              </div>
              <ManuscriptView
                markdown={data.content}
                anchors={anchors}
                activeId={activeId}
                onSelectionChange={setSelection}
              />
            </>
          )}
        </main>

        <aside
          aria-label="Commentaires"
          className="flex flex-col gap-4 lg:sticky lg:top-8 lg:max-h-[calc(100svh-4rem)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-base leading-snug font-semibold">
              {data ? pluralize(data.comments.length, "commentaire") : "Commentaires"}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openDraft({ start: 0, end: 0, quote: "" })}
              disabled={!data}
            >
              Remarque générale
            </Button>
          </div>
          {data?.comments.length === 0 && (
            <p className="border-t pt-4 text-muted-foreground">
              Personne n'a encore commenté cette version.
            </p>
          )}
          {data && data.comments.length > 0 && (
            <ol className="flex min-h-0 flex-col overflow-y-auto border-t">
              {data.comments.map((comment) => (
                <li key={comment.id} className="border-b">
                  <button
                    type="button"
                    aria-pressed={activeId === comment.id}
                    onClick={() => setActiveId(comment.id)}
                    className={cn(
                      "flex w-full flex-col gap-1.5 rounded-md border border-transparent px-3 py-4 text-left transition-colors duration-300 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                      activeId === comment.id && "border-gilt bg-primary/10",
                    )}
                  >
                    <span className="flex w-full flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-semibold">{comment.reviewerName}</span>
                      {comment.resolved && <Badge variant="success">Traité</Badge>}
                    </span>
                    {comment.quote && (
                      <span className="line-clamp-2 text-[15px] text-muted-foreground italic">
                        {quoted(comment.quote)}
                      </span>
                    )}
                    <span className="break-words whitespace-pre-wrap">{comment.body}</span>
                    <span className="text-[13px] text-muted-foreground">
                      {formatDate(comment.createdAt)}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      {selection && placement?.mode === "floating" && (
        <Button
          size="sm"
          className="absolute z-20 -translate-x-1/2 shadow-lg"
          style={{ top: placement.top, left: placement.left }}
          onPointerDown={(event) => commentSelection(event, selection)}
          onClick={() => openDraft(selection)}
        >
          <MessageSquarePlusIcon aria-hidden />
          Commenter
        </Button>
      )}

      {selection && placement?.mode === "docked" && (
        <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button
            size="lg"
            className="w-full max-w-sm shadow-lg"
            onPointerDown={(event) => commentSelection(event, selection)}
            onClick={() => openDraft(selection)}
          >
            <MessageSquarePlusIcon aria-hidden />
            Commenter la sélection
          </Button>
        </div>
      )}

      <CommentDialog token={token} draft={draft} onClose={() => setDraft(null)} />
    </>
  );
}

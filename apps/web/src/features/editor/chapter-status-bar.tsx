import { CircleAlertIcon, CircleCheckIcon, HardDriveDownloadIcon } from "lucide-react";
import { type FormEvent, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { useUpdateChapter } from "@/features/workspace/queries";
import type { Chapter } from "@/lib/api";
import { formatNumber, pluralize, quoted } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SaveStatus } from "./use-autosave";

type Props = {
  chapter: Chapter;
  workId: string;
  wordCount: number;
  sessionWords: number;
  status: SaveStatus;
  subdued: boolean;
  onRetry(): void;
};

function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry(): void }) {
  if (status === "error") {
    return (
      <Button variant="ghost" size="xs" onClick={onRetry} className="text-destructive">
        <CircleAlertIcon aria-hidden />
        Non enregistré, réessayer
      </Button>
    );
  }
  if (status === "local") {
    return (
      <span
        className="flex items-center gap-1.5 text-gilt"
        title="Le texte sera envoyé au serveur dès le retour du réseau."
      >
        <HardDriveDownloadIcon aria-hidden className="size-3.5" />
        Sur l'appareil
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span className="flex items-center gap-1.5">
        <CircleCheckIcon aria-hidden className="size-3.5 text-success" />
        Enregistré
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5">
      <Spinner aria-hidden className="size-3.5" />
      Enregistrement…
    </span>
  );
}

export function ChapterStatusBar({
  chapter,
  workId,
  wordCount,
  sessionWords,
  status,
  subdued,
  onRetry,
}: Props) {
  const updateChapter = useUpdateChapter(workId);
  const goal = chapter.wordGoal;
  const progress = goal ? Math.min(100, Math.round((wordCount / goal) * 100)) : 0;
  const reached = goal !== null && wordCount >= goal;
  const goalLabel = goal
    ? reached
      ? `Objectif de ${formatNumber(goal)} atteint`
      : `${progress} % de ${formatNumber(goal)}`
    : "Fixer un objectif";
  const wasReached = useRef(reached);

  useEffect(() => {
    if (reached && !wasReached.current && goal) {
      toast.success("Objectif atteint", {
        description: `${pluralize(goal, "mot")} pour ${quoted(chapter.title)}.`,
      });
    }
    wasReached.current = reached;
  }, [reached, goal, chapter.title]);

  function handleGoalSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(new FormData(event.currentTarget).get("goal"));
    updateChapter.mutate({ id: chapter.id, wordGoal: value > 0 ? Math.round(value) : null });
  }

  return (
    <footer
      className={cn(
        "@container flex min-h-11 shrink-0 items-center gap-x-5 overflow-hidden border-t bg-card px-4 text-sm whitespace-nowrap text-muted-foreground",
        subdued && "border-transparent bg-transparent",
      )}
    >
      <span className="font-medium text-foreground">{pluralize(wordCount, "mot")}</span>
      {!subdued && sessionWords !== 0 && (
        <span className="hidden @2xl:inline">
          {sessionWords > 0 ? "+" : "−"}
          {formatNumber(Math.abs(sessionWords))} cette session
        </span>
      )}
      {!subdued && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="xs">
              {goalLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start">
            <form onSubmit={handleGoalSubmit} className="flex flex-col gap-4">
              <Field>
                <FieldLabel htmlFor="goal">Objectif du chapitre, en mots</FieldLabel>
                <Input
                  id="goal"
                  name="goal"
                  type="number"
                  min={0}
                  step={100}
                  defaultValue={goal ?? ""}
                />
                <FieldDescription>Laissez vide pour retirer l'objectif.</FieldDescription>
              </Field>
              <Button type="submit" size="sm">
                Enregistrer l'objectif
              </Button>
            </form>
          </PopoverContent>
        </Popover>
      )}
      {!subdued && goal && !reached && (
        <Progress
          value={progress}
          aria-label="Avancement de l'objectif"
          className="hidden w-32 @xl:block"
        />
      )}
      <div className="ml-auto" aria-live="polite">
        <SaveIndicator status={status} onRetry={onRetry} />
      </div>
    </footer>
  );
}

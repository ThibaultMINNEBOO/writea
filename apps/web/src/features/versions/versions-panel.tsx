import { EllipsisIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { LoadError } from "@/components/load-error";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { OfflineUnavailable } from "@/features/offline/offline-unavailable";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { formatDate, pluralize, quoted } from "@/lib/format";
import { useCreateVersion, useDeleteVersion, useRestoreVersion, useVersions } from "./queries";

type Props = {
  workId: string;
  chapterId: string;
  beforeSnapshot(): Promise<void>;
  onRestored(): void;
  renderShare?(version: { id: string; shareToken: string | null }): ReactNode;
};

export function VersionsPanel({
  workId,
  chapterId,
  beforeSnapshot,
  onRestored,
  renderShare,
}: Props) {
  const { data: versions, isPending, isError, fetchStatus, refetch } = useVersions(chapterId);
  const online = useOnlineStatus();
  const createVersion = useCreateVersion(chapterId);
  const restoreVersion = useRestoreVersion(chapterId, workId);
  const deleteVersion = useDeleteVersion(chapterId);
  const [label, setLabel] = useState("");
  const [toRestore, setToRestore] = useState<{ id: string; label: string } | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await beforeSnapshot();
    const fallback = `Version du ${formatDate(new Date())}`;
    createVersion.mutate(label.trim() || fallback, {
      onSuccess: () => {
        setLabel("");
        toast.success("Version gardée");
      },
    });
  }

  async function handleRestore() {
    if (!toRestore) return;
    await beforeSnapshot();
    restoreVersion.mutate(toRestore.id, {
      onSuccess: () => {
        onRestored();
        toast.success(`${quoted(toRestore.label)} restaurée`, {
          description: "Votre texte précédent a été conservé dans une version.",
        });
      },
    });
    setToRestore(null);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form onSubmit={handleCreate}>
        <Field>
          <FieldLabel htmlFor="version-label">Garder une version du chapitre</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="version-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Premier jet"
              maxLength={120}
            />
            <InputGroupButton type="submit" disabled={createVersion.isPending || !online}>
              {createVersion.isPending ? <Spinner /> : "Garder"}
            </InputGroupButton>
          </InputGroup>
          <FieldDescription>
            Vous pourrez la restaurer ou la faire relire. Sans nom, elle porte la date du jour.
          </FieldDescription>
        </Field>
      </form>

      {!versions && fetchStatus === "paused" && (
        <OfflineUnavailable title="Versions indisponibles hors ligne" />
      )}
      {isError && !versions && (
        <LoadError title="Les versions n'ont pas pu être chargées" onRetry={() => void refetch()} />
      )}
      {isPending && fetchStatus !== "paused" && (
        <div role="status">
          <span className="sr-only">Chargement des versions</span>
          <Skeleton className="h-20 w-full" />
        </div>
      )}

      {versions?.length === 0 && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucune version gardée</EmptyTitle>
            <EmptyDescription>
              Gardez-en une avant de réécrire un passage : vous pourrez revenir en arrière.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {versions && versions.length > 0 && (
        <ol className="flex min-h-0 flex-col overflow-y-auto border-t pb-4">
          {versions.map((version) => (
            <li key={version.id} className="flex flex-col gap-2 border-b py-3">
              <div className="flex items-start gap-2">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-base leading-snug font-medium break-words">
                    {version.label}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    {formatDate(version.createdAt)}, {pluralize(version.wordCount, "mot")}
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Actions pour ${version.label}`}
                    >
                      <EllipsisIcon aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem disabled={!online} onSelect={() => setToRestore(version)}>
                        <RotateCcwIcon aria-hidden />
                        Restaurer
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={!online}
                        onSelect={() => deleteVersion.mutate(version.id)}
                      >
                        <Trash2Icon aria-hidden />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              {version.openComments > 0 && (
                <p className="text-[13px] text-gilt">
                  {pluralize(version.openComments, "commentaire")} à traiter
                </p>
              )}
              {renderShare?.(version)}
            </li>
          ))}
        </ol>
      )}

      <AlertDialog open={toRestore !== null} onOpenChange={(open) => !open && setToRestore(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restaurer {quoted(toRestore?.label)} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Le texte actuel du chapitre sera remplacé. Writea en garde une version juste avant,
              vous pourrez donc y revenir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestore}>Restaurer la version</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

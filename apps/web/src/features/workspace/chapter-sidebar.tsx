import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, PlusIcon, Trash2Icon } from "lucide-react";
import type { CSSProperties } from "react";
import { NavLink, useNavigate } from "react-router";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useOnlineStatus } from "@/hooks/use-online-status";
import type { ChapterSummary, WorkDetail } from "@/lib/api";
import { formatNumber, pluralize, quoted } from "@/lib/format";
import { toRoman } from "@/lib/numerals";
import { cn } from "@/lib/utils";
import { useCreateChapter, useDeleteChapter, useReorderChapters } from "./queries";

type ItemProps = {
  chapter: ChapterSummary;
  number: number;
  active: boolean;
  workId: string;
  canDelete: boolean;
  onDelete(id: string): void;
  onNavigate?(): void;
};

function SortableChapter({
  chapter,
  number,
  active,
  workId,
  canDelete,
  onDelete,
  onNavigate,
}: ItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: chapter.id,
  });

  const goalReached = chapter.wordGoal !== null && chapter.wordCount >= chapter.wordGoal;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group flex items-center rounded-md border border-transparent transition-colors duration-300 hover:bg-accent",
        active && "border-gilt bg-primary/10 shadow-glow",
        isDragging && "relative z-10 bg-accent",
      )}
    >
      <NavLink
        to={`/oeuvres/${workId}/chapitres/${chapter.id}`}
        onClick={onNavigate}
        className="flex min-h-12 min-w-0 flex-1 items-baseline gap-3 rounded-md py-2 pl-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          className={cn(
            "w-(--numeral-width) shrink-0 text-right font-heading text-sm",
            active ? "font-bold text-foreground" : "text-gilt",
          )}
        >
          <span aria-hidden>{toRoman(number)}</span>
          <span className="sr-only">Chapitre {number}</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("truncate text-base leading-snug", active && "font-semibold")}>
            {chapter.title}
          </span>
          <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <span className="truncate">
              {chapter.wordGoal
                ? `${formatNumber(chapter.wordCount)} / ${pluralize(chapter.wordGoal, "mot")}`
                : pluralize(chapter.wordCount, "mot")}
            </span>
            {goalReached && <Badge variant="rare">Atteint</Badge>}
          </span>
        </span>
      </NavLink>
      <div className="flex w-0 shrink-0 overflow-hidden group-focus-within:w-auto group-focus-within:overflow-visible group-hover:w-auto pointer-coarse:w-auto">
        <button
          type="button"
          aria-label={`Déplacer ${chapter.title}`}
          className="grid size-7 cursor-grab touch-none place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon aria-hidden className="size-4" />
        </button>
        {canDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon-xs" aria-label={`Supprimer ${chapter.title}`}>
                <Trash2Icon aria-hidden />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer {quoted(chapter.title)} ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Le chapitre, ses versions et les commentaires de relecture seront définitivement
                  supprimés.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => onDelete(chapter.id)}>
                  Supprimer le chapitre
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </li>
  );
}

type Props = {
  work: WorkDetail;
  activeId?: string;
  className?: string;
  onNavigate?(): void;
};

export function ChapterSidebar({ work, activeId, className, onNavigate }: Props) {
  const navigate = useNavigate();
  const createChapter = useCreateChapter(work.id);
  const online = useOnlineStatus();
  const deleteChapter = useDeleteChapter(work.id);
  const reorder = useReorderChapters(work.id);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const longestNumeral = Math.max(2, ...work.chapters.map((_, index) => toRoman(index + 1).length));
  const numeralColumn: CSSProperties & { "--numeral-width": string } = {
    "--numeral-width": `${longestNumeral * 0.6}rem`,
  };
  const totalWords = work.chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0);

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const ids = work.chapters.map((chapter) => chapter.id);
    const next = arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
    reorder.mutate(next);
  }

  function handleCreate() {
    createChapter.mutate(undefined, {
      onSuccess: (chapter) => {
        navigate(`/oeuvres/${work.id}/chapitres/${chapter.id}`);
        onNavigate?.();
      },
    });
  }

  function handleDelete(id: string) {
    deleteChapter.mutate(id, {
      onSuccess: () => {
        if (id !== activeId) return;
        const fallback = work.chapters.find((chapter) => chapter.id !== id);
        navigate(fallback ? `/oeuvres/${work.id}/chapitres/${fallback.id}` : `/oeuvres/${work.id}`);
      },
    });
  }

  return (
    <aside
      aria-label="Chapitres"
      className={cn(
        "flex h-full w-72 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground",
        className,
      )}
    >
      <div className="flex items-end justify-between gap-2 px-4 pt-4 pb-3">
        <div>
          <h2 className="font-heading text-base leading-snug font-semibold">Chapitres</h2>
          <p className="text-[13px] text-muted-foreground">
            {pluralize(totalWords, "mot")} au total
          </p>
        </div>
        <Button
          variant="outline"
          size="xs"
          onClick={handleCreate}
          disabled={createChapter.isPending || !online}
        >
          <PlusIcon aria-hidden />
          Ajouter
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={work.chapters} strategy={verticalListSortingStrategy}>
            <ol className="flex flex-col gap-1 p-2" style={numeralColumn}>
              {work.chapters.map((chapter, index) => (
                <SortableChapter
                  key={chapter.id}
                  chapter={chapter}
                  number={index + 1}
                  active={chapter.id === activeId}
                  workId={work.id}
                  canDelete={online && work.chapters.length > 1}
                  onDelete={handleDelete}
                  onNavigate={onNavigate}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      </div>
    </aside>
  );
}

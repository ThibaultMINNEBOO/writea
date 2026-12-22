import { BookDownIcon, EllipsisIcon, Trash2Icon } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { epubUrl, type WorkSummary } from "@/lib/api";
import { quoted } from "@/lib/format";
import { useDeleteWork } from "./queries";

export function WorkActions({ work }: { work: WorkSummary }) {
  const deleteWork = useDeleteWork();
  const online = useOnlineStatus();

  return (
    <div className="relative z-10 shrink-0">
      <AlertDialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions pour ${work.title}`}>
              <EllipsisIcon aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem asChild disabled={!online}>
                <a href={epubUrl(work.id)} download>
                  <BookDownIcon aria-hidden />
                  Exporter en EPUB
                </a>
              </DropdownMenuItem>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem variant="destructive" disabled={!online}>
                  <Trash2Icon aria-hidden />
                  Supprimer l'œuvre
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer {quoted(work.title)} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Tous les chapitres, versions et commentaires de relecture seront définitivement
              supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => deleteWork.mutate(work.id)}>
              Supprimer l'œuvre
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

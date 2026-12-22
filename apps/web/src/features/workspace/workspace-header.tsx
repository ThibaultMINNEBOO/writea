import {
  ArrowLeftIcon,
  BookDownIcon,
  EllipsisVerticalIcon,
  FocusIcon,
  PanelLeftIcon,
  PanelRightIcon,
  TypeIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { UserMenu } from "@/features/auth/user-menu";
import { OfflineBadge } from "@/features/offline/offline-badge";
import { ThemeMenuItems, ThemeToggle } from "@/features/theme/theme-toggle";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { epubUrl } from "@/lib/api";

type Props = {
  workId: string;
  title: string;
  sidebarOpen: boolean;
  toolsOpen: boolean;
  typewriter: boolean;
  onToggleSidebar(): void;
  onToggleTools(open: boolean): void;
  onToggleTypewriter(): void;
  onEnterFocus(): void;
};

function WithTooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">{children}</span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function ExportButton({ workId }: { workId: string }) {
  const online = useOnlineStatus();
  if (!online) {
    return (
      <Button variant="ghost" size="sm" disabled aria-label="Export EPUB indisponible hors ligne">
        <BookDownIcon aria-hidden />
        EPUB
      </Button>
    );
  }
  return (
    <Button variant="ghost" size="sm" asChild>
      <a href={epubUrl(workId)} download aria-label="Exporter en EPUB">
        <BookDownIcon aria-hidden />
        EPUB
      </a>
    </Button>
  );
}

type OptionsProps = Pick<Props, "workId" | "typewriter" | "onToggleTypewriter" | "onEnterFocus">;

function PhoneOptions({ workId, typewriter, onToggleTypewriter, onEnterFocus }: OptionsProps) {
  const online = useOnlineStatus();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Options" className="md:hidden">
          <EllipsisVerticalIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={onEnterFocus}>
            <FocusIcon aria-hidden />
            Mode focus
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem checked={typewriter} onCheckedChange={onToggleTypewriter}>
            <TypeIcon aria-hidden />
            Défilement machine à écrire
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem asChild disabled={!online}>
            <a href={epubUrl(workId)} download>
              <BookDownIcon aria-hidden />
              Exporter en EPUB
            </a>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <ThemeMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function WorkspaceHeader({
  workId,
  title,
  sidebarOpen,
  toolsOpen,
  typewriter,
  onToggleSidebar,
  onToggleTools,
  onToggleTypewriter,
  onEnterFocus,
}: Props) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b bg-card px-1 sm:px-2">
      <WithTooltip label="Bibliothèque">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link to="/" aria-label="Retour à la bibliothèque">
            <ArrowLeftIcon aria-hidden />
          </Link>
        </Button>
      </WithTooltip>
      <WithTooltip label={sidebarOpen ? "Masquer les chapitres" : "Afficher les chapitres"}>
        <Toggle
          size="sm"
          pressed={sidebarOpen}
          onPressedChange={onToggleSidebar}
          aria-label="Chapitres"
        >
          <PanelLeftIcon aria-hidden />
        </Toggle>
      </WithTooltip>
      <h1 className="min-w-0 truncate px-2 font-heading text-base font-semibold">{title}</h1>
      <div className="ml-auto flex shrink-0 items-center gap-1">
        <OfflineBadge />
        <div className="hidden items-center gap-1 md:flex">
          <ExportButton workId={workId} />
          <WithTooltip label="Garder la ligne en cours au centre">
            <Toggle
              size="sm"
              pressed={typewriter}
              onPressedChange={onToggleTypewriter}
              aria-label="Défilement machine à écrire"
            >
              <TypeIcon aria-hidden />
            </Toggle>
          </WithTooltip>
          <WithTooltip label="Mode focus (⌘⇧F)">
            <Button variant="ghost" size="icon-sm" onClick={onEnterFocus} aria-label="Mode focus">
              <FocusIcon aria-hidden />
            </Button>
          </WithTooltip>
          <ThemeToggle />
        </div>
        <PhoneOptions
          workId={workId}
          typewriter={typewriter}
          onToggleTypewriter={onToggleTypewriter}
          onEnterFocus={onEnterFocus}
        />
        <UserMenu />
        <WithTooltip label={toolsOpen ? "Masquer les outils" : "Synonymes, versions, relecture"}>
          <Toggle
            size="sm"
            pressed={toolsOpen}
            onPressedChange={onToggleTools}
            aria-label="Outils d'écriture"
          >
            <PanelRightIcon aria-hidden />
          </Toggle>
        </WithTooltip>
      </div>
    </header>
  );
}

import {
  CompassIcon,
  DownloadIcon,
  EllipsisVerticalIcon,
  type LucideIcon,
  MonitorDownIcon,
  ShareIcon,
  SquarePlusIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { quoted } from "@/lib/format";
import { detectInstallPlatform, type InstallPlatform, useInstallPrompt } from "./install-prompt";

type Step = { icon: LucideIcon; text: string };

const instructions: Record<InstallPlatform, { intro: string; steps: Step[] }> = {
  ios: {
    intro: "Sur iPhone et iPad, l'installation se fait depuis Safari.",
    steps: [
      { icon: ShareIcon, text: "Touchez le bouton Partager en bas de l'écran." },
      {
        icon: SquarePlusIcon,
        text: `Choisissez ${quoted("Sur l'écran d'accueil")}, puis ${quoted("Ajouter")}.`,
      },
    ],
  },
  "safari-mac": {
    intro: "Safari installe Writea comme une application du Dock.",
    steps: [
      { icon: CompassIcon, text: "Ouvrez le menu Fichier de Safari." },
      {
        icon: SquarePlusIcon,
        text: `Choisissez ${quoted("Ajouter au Dock")}, puis ${quoted("Ajouter")}.`,
      },
    ],
  },
  firefox: {
    intro: "Firefox ne sait pas encore installer d'application web sur ordinateur.",
    steps: [
      {
        icon: EllipsisVerticalIcon,
        text: `Sur Android, ouvrez le menu ⋮ puis ${quoted("Installer")}.`,
      },
      {
        icon: MonitorDownIcon,
        text: "Sur ordinateur, ouvrez Writea dans Chrome ou Edge pour l'installer.",
      },
    ],
  },
  other: {
    intro: "Votre navigateur propose l'installation depuis son menu.",
    steps: [
      {
        icon: MonitorDownIcon,
        text: "Cliquez sur l'icône d'installation à droite de la barre d'adresse.",
      },
      {
        icon: EllipsisVerticalIcon,
        text: `Sinon, ouvrez le menu ⋮ du navigateur et choisissez ${quoted("Installer Writea")}.`,
      },
    ],
  },
};

export function InstallAppButton({ className }: { className?: string }) {
  const { canPrompt, isInstalled, install } = useInstallPrompt();
  const [helpOpen, setHelpOpen] = useState(false);

  if (isInstalled) return null;

  const { intro, steps } = instructions[detectInstallPlatform()];

  async function handleClick() {
    if (!canPrompt) {
      setHelpOpen(true);
      return;
    }
    if (await install()) toast.success("Writea est installée sur votre appareil");
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => void handleClick()} className={className}>
        <DownloadIcon aria-hidden data-icon="inline-start" />
        <span className="hidden sm:inline">Installer l'app</span>
        <span className="sr-only sm:hidden">Installer l'application</span>
      </Button>
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Installer Writea</DialogTitle>
            <DialogDescription>
              {intro} Vos manuscrits s'ouvriront alors dans leur propre fenêtre, même hors ligne.
            </DialogDescription>
          </DialogHeader>
          <ol className="border-y">
            {steps.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4 py-3 not-last:border-b">
                <Icon aria-hidden className="size-5 shrink-0 text-primary" />
                {text}
              </li>
            ))}
          </ol>
          <DialogFooter>
            <Button onClick={() => setHelpOpen(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

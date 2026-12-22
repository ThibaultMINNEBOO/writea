import { CloudOffIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineBadge() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="warning" asChild>
          <button
            type="button"
            className="outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CloudOffIcon aria-hidden />
            Hors ligne
          </button>
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        Vos modifications sont gardées sur cet appareil et seront synchronisées au retour du réseau.
      </TooltipContent>
    </Tooltip>
  );
}

import { useQueryClient } from "@tanstack/react-query";
import { LogOutIcon, MonitorDownIcon, UserIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInstallPrompt } from "@/features/pwa/install-prompt";
import { authClient } from "@/lib/auth-client";
import { queryPersister } from "@/lib/query-persistence";
import { forgetCachedUser, useCurrentUser } from "./use-current-user";

export function UserMenu() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useCurrentUser();
  const { canPrompt, isInstalled, install } = useInstallPrompt();
  if (!user) return null;

  async function signOut() {
    await authClient.signOut();
    forgetCachedUser();
    queryClient.clear();
    await queryPersister.removeClient();
    navigate("/connexion", { replace: true });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Mon compte">
          <UserIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col">
          <span>{user.name}</span>
          <span className="truncate text-[13px] font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {canPrompt && !isInstalled && (
            <DropdownMenuItem onSelect={() => void install()}>
              <MonitorDownIcon aria-hidden />
              Installer l'application
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={signOut}>
            <LogOutIcon aria-hidden />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

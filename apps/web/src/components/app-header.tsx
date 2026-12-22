import { Logo } from "@/components/logo";
import { UserMenu } from "@/features/auth/user-menu";
import { OfflineBadge } from "@/features/offline/offline-badge";
import { InstallAppButton } from "@/features/pwa/install-app-button";
import { ThemeToggle } from "@/features/theme/theme-toggle";

export function AppHeader() {
  return (
    <header className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      <Logo />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <OfflineBadge />
        <InstallAppButton />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}

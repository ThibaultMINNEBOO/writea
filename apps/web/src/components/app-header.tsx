import { Logo } from "@/components/logo";
import { UserMenu } from "@/features/auth/user-menu";
import { OfflineBadge } from "@/features/offline/offline-badge";
import { InstallAppButton } from "@/features/pwa/install-app-button";
import { ThemeToggle } from "@/features/theme/theme-toggle";

export function AppHeader() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <OfflineBadge />
          <InstallAppButton />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

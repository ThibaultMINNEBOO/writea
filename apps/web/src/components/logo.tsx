import { FeatherIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

const markClass = "flex items-center gap-2 font-heading text-xl font-bold";

function LogoMark() {
  return (
    <>
      <FeatherIcon aria-hidden className="size-5 text-gilt" />
      Writea
    </>
  );
}

export function Logo({ linked = true, className }: { linked?: boolean; className?: string }) {
  if (!linked) {
    return (
      <span className={cn(markClass, className)}>
        <LogoMark />
      </span>
    );
  }
  return (
    <Link
      to="/"
      aria-label="Writea, accueil"
      className={cn(
        markClass,
        "min-h-11 transition-colors duration-300 hover:text-gilt",
        className,
      )}
    >
      <LogoMark />
    </Link>
  );
}

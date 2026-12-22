import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme === "light" ? "light" : "dark"}
      className="font-sans!"
      icons={{
        success: <CircleCheckIcon aria-hidden className="size-4 text-success" />,
        info: <InfoIcon aria-hidden className="size-4 text-gilt" />,
        warning: <TriangleAlertIcon aria-hidden className="size-4 text-gilt" />,
        error: <OctagonXIcon aria-hidden className="size-4 text-destructive" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "6px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "shadow-md! text-[15px]!",
          description: "text-muted-foreground!",
          actionButton: "bg-primary! text-primary-foreground! rounded-md! h-9! px-3!",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };

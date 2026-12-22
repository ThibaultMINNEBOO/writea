import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";
import type * as React from "react";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent font-heading font-semibold whitespace-nowrap transition-colors duration-300 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:border-border disabled:opacity-35 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-primary-border bg-primary text-primary-foreground not-disabled:hover:bg-primary-hover",
        outline:
          "border-gilt bg-transparent text-gilt not-disabled:hover:bg-primary/10 aria-expanded:bg-primary/10",
        secondary:
          "border-border bg-secondary text-secondary-foreground not-disabled:hover:border-gilt",
        ghost:
          "bg-transparent text-muted-foreground not-disabled:hover:bg-accent not-disabled:hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground",
        destructive: "border-crimson bg-crimson text-parchment not-disabled:hover:bg-crimson-hover",
        word: "border-input bg-card font-sans font-medium text-foreground not-disabled:hover:border-gilt not-disabled:hover:bg-primary/10",
      },
      size: {
        default: "h-10 px-5 text-sm pointer-coarse:h-11",
        xs: "h-7 gap-1.5 px-2.5 text-xs pointer-coarse:h-11 pointer-coarse:px-3.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 px-3.5 text-[13px] pointer-coarse:h-11",
        lg: "h-12 px-7 text-base",
        word: "h-8 gap-1.5 px-2.5 text-[15px] pointer-coarse:h-11 pointer-coarse:px-3.5",
        icon: "size-10 pointer-coarse:size-11",
        "icon-xs": "size-7 pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 pointer-coarse:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };

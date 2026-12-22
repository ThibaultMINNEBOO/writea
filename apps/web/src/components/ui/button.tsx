import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";
import type * as React from "react";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent font-semibold whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "rounded-full bg-primary text-primary-foreground not-disabled:hover:bg-primary-hover",
        outline:
          "border-input bg-transparent text-foreground not-disabled:hover:bg-accent aria-expanded:bg-accent",
        ghost:
          "bg-transparent font-medium text-muted-foreground not-disabled:hover:bg-accent not-disabled:hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground",
        destructive:
          "rounded-full bg-destructive text-background not-disabled:hover:bg-destructive/85",
        word: "font-serif font-normal text-primary underline decoration-primary/40 underline-offset-4 not-disabled:hover:decoration-primary",
      },
      size: {
        default: "h-10 px-5 text-[15px] pointer-coarse:h-11",
        xs: "h-7 gap-1.5 px-2.5 text-[13px] pointer-coarse:h-11 pointer-coarse:px-3.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-3.5 text-sm pointer-coarse:h-11",
        lg: "h-12 px-7 text-base",
        word: "h-9 gap-1.5 text-lg pointer-coarse:h-11",
        icon: "size-10 pointer-coarse:size-11",
        "icon-xs": "size-7 pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 pointer-coarse:size-11",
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

import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { Loader } from "./loader";

const buttonVariants = cva(
  "pressable inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-bold disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
  {
    variants: {
      variant: {
        default: "bg-ink text-white hover:bg-ink/85 focus-visible:ring-ink",
        accent: "bg-peach text-ink hover:bg-orange-100 focus-visible:ring-peach focus-visible:ring-offset-ink",
        outline: "border border-ink/25 text-ink hover:bg-orange-50 focus-visible:ring-ink",
        ghost: "text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-ink",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & (
    | { asChild: true; loadingLabel?: never }
    | { asChild?: false; loadingLabel?: string | false }
  );

export function Button({ className, variant, asChild, loadingLabel, children, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={cn(buttonVariants({ variant, className }), loadingLabel && "disabled:opacity-100")}
      {...props}
      {...(loadingLabel && { disabled: true, "aria-busy": true })}
    >
      {loadingLabel ? <Loader variant="button">{loadingLabel}</Loader> : children}
    </Component>
  );
}

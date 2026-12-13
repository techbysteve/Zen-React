import { cn } from "../../lib/utils";

type LoaderProps = {
  children: string;
  variant?: "default" | "inverse" | "button";
  className?: string;
};

export function Loader({ children, variant = "default", className }: LoaderProps) {
  const compact = variant === "button";

  return (
    <span
      role="status"
      className={cn(
        "grid content-center justify-items-center text-center",
        compact ? "gap-0.5 text-xs" : "gap-3 text-sm font-medium",
        variant === "default" && "text-ink/75",
        variant === "inverse" && "text-white",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "rounded-full border-2 motion-safe:animate-spin",
          compact ? "size-4 border-current/25 border-t-current" : "size-8 border-peach/45",
          variant === "default" && "border-t-rust",
          variant === "inverse" && "border-t-white",
        )}
      />
      <span>{children}</span>
    </span>
  );
}

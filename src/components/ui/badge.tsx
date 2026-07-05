import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Badge({
  className,
  variant = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: "default" | "live" | "sold" | "gavel" }) {
  const variants = {
    default: "bg-ink-700 text-paper-dim",
    live: "bg-live/15 text-live",
    sold: "bg-sold/15 text-sold",
    gavel: "bg-gavel/15 text-gavel",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

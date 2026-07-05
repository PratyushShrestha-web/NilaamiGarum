import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-xl border border-ink-border bg-ink-800 px-4 text-sm text-paper placeholder:text-paper-dim/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gavel/60",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

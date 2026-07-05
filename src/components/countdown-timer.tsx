"use client";

import { useEffect, useState } from "react";
import { formatTimeRemaining, isEndingSoon } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function CountdownTimer({
  endsAt,
  className,
}: {
  endsAt: string | Date;
  className?: string;
}) {
  const [label, setLabel] = useState(() => formatTimeRemaining(endsAt));
  const [ending, setEnding] = useState(() => isEndingSoon(endsAt));

  useEffect(() => {
    const id = setInterval(() => {
      setLabel(formatTimeRemaining(endsAt));
      setEnding(isEndingSoon(endsAt));
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return (
    <span
      className={cn(
        "font-mono tabular-nums",
        ending && label !== "Ended" ? "text-live" : "text-paper-dim",
        label === "Ended" && "text-paper-dim",
        className
      )}
    >
      {label}
    </span>
  );
}

"use client";

import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display text-xl font-bold">Something went wrong</h1>
      <p className="text-sm text-paper-dim">
        {error.message === "FORBIDDEN"
          ? "You don't have access to this page."
          : "Give it another try — if this keeps happening, come back later."}
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}

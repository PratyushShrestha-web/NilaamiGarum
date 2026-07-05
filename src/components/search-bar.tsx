"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/auctions?q=${encodeURIComponent(value)}`);
      }}
      className="relative w-full max-w-xl"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-dim" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search titles, categories, sellers..."
        className="h-10 w-full rounded-full border border-ink-border bg-ink-800 pl-10 pr-4 text-sm text-paper placeholder:text-paper-dim/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gavel/60"
      />
    </form>
  );
}

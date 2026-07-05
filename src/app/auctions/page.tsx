import Link from "next/link";
import { searchAuctions } from "@/lib/actions/auction.actions";
import { AuctionCard } from "@/components/auction-card";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const SORTS = [
  { key: "newest", label: "Newest" },
  { key: "ending_soon", label: "Ending soon" },
  { key: "highest_bid", label: "Highest bid" },
  { key: "price", label: "Lowest starting price" },
] as const;

export default async function AuctionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const { q, category, sort } = await searchParams;
  const [auctions, categories] = await Promise.all([
    searchAuctions({ q, category, sort: sort as any }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold">
        {q ? `Results for "${q}"` : "All auctions"}
      </h1>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href={{ pathname: "/auctions", query: { ...(q ? { q } : {}), sort } }}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs",
            !category ? "border-gavel text-gavel" : "border-ink-border text-paper-dim"
          )}
        >
          All categories
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={{ pathname: "/auctions", query: { ...(q ? { q } : {}), category: c.slug, sort } }}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs",
              category === c.slug ? "border-gavel text-gavel" : "border-ink-border text-paper-dim"
            )}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-ink-border pt-3">
        {SORTS.map((s) => (
          <Link
            key={s.key}
            href={{ pathname: "/auctions", query: { ...(q ? { q } : {}), category, sort: s.key } }}
            className={cn(
              "rounded-full px-3 py-1 text-xs",
              (sort ?? "newest") === s.key ? "bg-ink-700 text-paper" : "text-paper-dim hover:text-paper"
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {auctions.length === 0 ? (
        <p className="mt-16 text-center text-paper-dim">
          Nothing matches yet. Try a different search or{" "}
          <Link href="/auctions/new" className="text-gavel underline">list your own item</Link>.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {auctions.map((a) => (
            <AuctionCard key={a.id} auction={a} />
          ))}
        </div>
      )}
    </div>
  );
}

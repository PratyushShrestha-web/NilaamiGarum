import { prisma } from "@/lib/prisma";
import { formatFakeMoney } from "@/lib/utils";

export async function BidTicker() {
  const recentBids = await prisma.bid.findMany({
    orderBy: { createdAt: "desc" },
    take: 16,
    include: { bidder: true, auction: true },
  });

  if (recentBids.length === 0) return null;

  // Duplicate the list so the CSS scroll animation loops seamlessly.
  const items = [...recentBids, ...recentBids];

  return (
    <div className="overflow-hidden border-y border-ink-border bg-ink-900 py-2.5">
      <div className="flex w-max animate-ticker gap-8">
        {items.map((bid, i) => (
          <div key={`${bid.id}-${i}`} className="flex shrink-0 items-center gap-2 font-mono text-xs">
            <span className="text-paper-dim">@{bid.bidder.username}</span>
            <span className="text-paper-dim/60">bid</span>
            <span className="font-semibold text-gavel">{formatFakeMoney(bid.amount)}</span>
            <span className="text-paper-dim/60">on</span>
            <span className="max-w-[180px] truncate text-paper">{bid.auction.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { getAuctionById } from "@/lib/actions/auction.actions";
import { getCurrentDbUser } from "@/lib/auth";
import { ImageGallery } from "@/components/image-gallery";
import { CountdownTimer } from "@/components/countdown-timer";
import { BidForm } from "@/components/bid-form";
import { Badge } from "@/components/ui/badge";
import { formatFakeMoney } from "@/lib/utils";

export const revalidate = 0;

const CONDITION_LABEL: Record<string, string> = {
  NEW: "New",
  LIKE_NEW: "Like new",
  GOOD: "Good",
  FAIR: "Fair",
  FOR_PARTS: "For parts",
};

export default async function AuctionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auction = await getAuctionById(id);
  if (!auction) notFound();

  const { userId } = await auth();
  const dbUser = await getCurrentDbUser().catch(() => null);

  const hasEnded = auction.status !== "LIVE" || new Date(auction.endsAt) <= new Date();
  const currentHigh = auction.currentBid ?? auction.startingPrice;
  const isOwner = dbUser?.id === auction.sellerId;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <ImageGallery images={auction.images} title={auction.title} />

        <div className="space-y-6">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge variant={hasEnded ? "sold" : "live"}>{hasEnded ? auction.status : "Live"}</Badge>
              <Badge>{CONDITION_LABEL[auction.condition]}</Badge>
              <Link href={`/auctions?category=${auction.category.slug}`}>
                <Badge variant="gavel">{auction.category.name}</Badge>
              </Link>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{auction.title}</h1>
            <Link href={`/profile/${auction.seller.username}`} className="text-sm text-paper-dim hover:text-gavel">
              Sold by @{auction.seller.username}
            </Link>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-ink-border bg-ink-800 p-4">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-paper-dim">
                {auction.bids.length > 0 ? "Current highest bid" : "Starting price"}
              </p>
              <p className="font-mono text-3xl font-bold text-gavel">{formatFakeMoney(currentHigh)}</p>
              {auction.bids[0] && (
                <p className="text-xs text-paper-dim">by @{auction.bids[0].bidder.username}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wide text-paper-dim">Time remaining</p>
              <CountdownTimer endsAt={auction.endsAt} className="text-xl font-bold" />
              <p className="text-xs text-paper-dim">{auction.bids.length} bids</p>
            </div>
          </div>

          <BidForm
            auctionId={auction.id}
            currentHigh={currentHigh}
            isOwner={isOwner}
            hasEnded={hasEnded}
            isSignedIn={!!userId}
          />

          <div>
            <h2 className="mb-2 font-display text-base font-bold">Description</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-paper-dim">
              {auction.description}
            </p>
          </div>

          <div>
            <h2 className="mb-2 font-display text-base font-bold">Bid history</h2>
            {auction.bids.length === 0 ? (
              <p className="text-sm text-paper-dim">No bids yet — be the first.</p>
            ) : (
              <ul className="divide-y divide-ink-border rounded-xl border border-ink-border bg-ink-800">
                {auction.bids.map((bid) => (
                  <li key={bid.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="text-paper-dim">@{bid.bidder.username}</span>
                    <span className="font-mono font-semibold text-paper">{formatFakeMoney(bid.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

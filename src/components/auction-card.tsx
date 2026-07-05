import Link from "next/link";
import Image from "next/image";
import { Gavel } from "lucide-react";
import { CountdownTimer } from "@/components/countdown-timer";
import { formatFakeMoney } from "@/lib/utils";

type CardAuction = {
  id: string;
  title: string;
  startingPrice: number;
  currentBid: number | null;
  endsAt: Date | string;
  images: { url: string }[];
  bids: { id: string }[];
  seller: { username: string };
};

export function AuctionCard({ auction }: { auction: CardAuction }) {
  const image = auction.images[0]?.url;
  const highBid = auction.currentBid ?? auction.startingPrice;

  return (
    <Link
      href={`/auctions/${auction.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ink-border bg-ink-800 transition-transform hover:-translate-y-1 hover:border-ink-600"
    >
      <div className="relative aspect-square overflow-hidden bg-ink-700">
        {image ? (
          <Image
            src={image}
            alt={auction.title}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-paper-dim">
            <Gavel className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-paper">
          {auction.title}
        </h3>
        <div className="mt-auto flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-paper-dim">
              {auction.bids.length > 0 ? "Current bid" : "Starting price"}
            </p>
            <p className="font-mono text-base font-bold text-gavel">{formatFakeMoney(highBid)}</p>
          </div>
          <div className="text-right">
            <CountdownTimer endsAt={auction.endsAt} className="text-xs" />
            <p className="text-[11px] text-paper-dim">{auction.bids.length} bids</p>
          </div>
        </div>
        <p className="truncate text-[11px] text-paper-dim">@{auction.seller.username}</p>
      </div>
    </Link>
  );
}

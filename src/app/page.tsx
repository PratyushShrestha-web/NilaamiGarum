import Link from "next/link";
import { Gavel, TrendingUp, Timer, Sparkles } from "lucide-react";
import { getHomeFeed } from "@/lib/actions/auction.actions";
import { AuctionCard } from "@/components/auction-card";
import { BidTicker } from "@/components/bid-ticker";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion-fade";

export const revalidate = 0;

export default async function HomePage() {
  const { newest, endingSoon, popular, categories } = await getHomeFeed();

  return (
    <div>
      <BidTicker />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <FadeIn>
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-gavel/40 bg-gavel/10 animate-pulseRing">
              <Gavel className="h-5 w-5 text-gavel" />
            </div>
            <h1 className="text-balance font-display text-4xl font-extrabold leading-tight sm:text-6xl">
              Bid it. Win it.
              <br />
              <span className="text-gavel">Never lose a real dollar.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-balance text-paper-dim">
              Every account opens with $10,000 in fake balance. List what you'd sell, chase what you want —
              we're just here to see if the idea has legs.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Link href="/auctions/new"><Button size="lg">Start an auction</Button></Link>
              <Link href="/auctions"><Button size="lg" variant="outline">Browse listings</Button></Link>
            </div>
          </div>
        </FadeIn>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/auctions?category=${c.slug}`}
                className="rounded-full border border-ink-border bg-ink-800 px-4 py-2 text-xs font-medium text-paper-dim transition-colors hover:border-gavel/50 hover:text-paper"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <AuctionRail
        icon={<Timer className="h-4 w-4 text-live" />}
        title="Ending soon"
        subtitle="Last call — these close first"
        auctions={endingSoon}
      />
      <AuctionRail
        icon={<Sparkles className="h-4 w-4 text-gavel" />}
        title="Newest listings"
        subtitle="Fresh off the shelf"
        auctions={newest}
      />
      <AuctionRail
        icon={<TrendingUp className="h-4 w-4 text-sold" />}
        title="Popular right now"
        subtitle="Most contested bidding wars"
        auctions={popular}
      />

      {newest.length === 0 && (
        <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
          <p className="text-paper-dim">
            No live auctions yet. <Link href="/auctions/new" className="text-gavel underline">Be the first to list something.</Link>
          </p>
        </div>
      )}
    </div>
  );
}

function AuctionRail({
  icon,
  title,
  subtitle,
  auctions,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  auctions: any[];
}) {
  if (auctions.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <span className="text-xs text-paper-dim">— {subtitle}</span>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {auctions.map((a) => (
          <AuctionCard key={a.id} auction={a} />
        ))}
      </div>
    </section>
  );
}

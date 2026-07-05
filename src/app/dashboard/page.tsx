import { getDashboardData } from "@/lib/actions/user.actions";
import { AuctionCard } from "@/components/auction-card";
import { Badge } from "@/components/ui/badge";
import { formatFakeMoney } from "@/lib/utils";

export const revalidate = 0;

export default async function DashboardPage() {
  const { user, won, created, biddingOn, notifications } = await getDashboardData();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-10 grid gap-4 sm:grid-cols-4">
        <StatCard label="Fake balance" value={formatFakeMoney(user.balance)} accent />
        <StatCard label="Auctions won" value={won.length} />
        <StatCard label="Auctions created" value={created.length} />
        <StatCard label="Currently bidding on" value={biddingOn.length} />
      </div>

      <Section title="Currently bidding on" empty="You haven't placed any bids yet.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {biddingOn.map((a: any) => (
            <AuctionCard key={a.id} auction={a} />
          ))}
        </div>
      </Section>

      <Section title="Your listings" empty="You haven't listed anything yet.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {created.map((a: any) => (
            <AuctionCard key={a.id} auction={a} />
          ))}
        </div>
      </Section>

      <Section title="Auctions you won" empty="Nothing won yet — go place a bid.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {won.map((a: any) => (
            <AuctionCard
              key={a.id}
              auction={{
                id: a.id,
                title: a.title,
                startingPrice: a.startingPrice,
                currentBid: a.currentBid,
                endsAt: a.endsAt,
                images: a.images,
                bids: [],
                seller: a.seller,
              }}
            />
          ))}
        </div>
      </Section>

      <Section title="Notifications" empty="Nothing new.">
        <ul className="divide-y divide-ink-border rounded-xl border border-ink-border bg-ink-800">
          {notifications.map((n) => (
            <li key={n.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <span className={n.read ? "text-paper-dim" : "text-paper"}>{n.message}</span>
              <Badge variant={n.type === "OUTBID" ? "live" : "sold"}>{n.type.replace("_", " ")}</Badge>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-ink-border bg-ink-800 p-4">
      <p className="text-[11px] uppercase tracking-wide text-paper-dim">{label}</p>
      <p className={`font-mono text-2xl font-bold ${accent ? "text-gavel" : "text-paper"}`}>{value}</p>
    </div>
  );
}

function Section({
  title,
  empty,
  children,
}: {
  title: string;
  empty: string;
  children: React.ReactNode & { props?: { children?: any[] } };
}) {
  const isEmpty = Array.isArray((children as any)?.props?.children)
    ? (children as any).props.children.length === 0
    : false;

  return (
    <section className="mb-10">
      <h2 className="mb-3 font-display text-lg font-bold">{title}</h2>
      {isEmpty ? <p className="text-sm text-paper-dim">{empty}</p> : children}
    </section>
  );
}

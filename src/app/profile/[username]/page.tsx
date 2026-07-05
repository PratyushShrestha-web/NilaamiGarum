import { notFound } from "next/navigation";
import { getProfileByUsername } from "@/lib/actions/user.actions";
import { AuctionCard } from "@/components/auction-card";
import { formatFakeMoney } from "@/lib/utils";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const data = await getProfileByUsername(username);
  if (!data) notFound();

  const { user, wonCount, soldCount } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-10 flex flex-wrap items-center gap-6 rounded-2xl border border-ink-border bg-ink-800 p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-700 font-display text-xl font-bold">
          {user.username[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-xl font-bold">@{user.username}</h1>
          <p className="text-sm text-paper-dim">
            Member since {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="ml-auto flex gap-6 text-center">
          <Stat label="Balance" value={formatFakeMoney(user.balance)} />
          <Stat label="Won" value={wonCount} />
          <Stat label="Sold" value={soldCount} />
        </div>
      </div>

      <h2 className="mb-3 font-display text-lg font-bold">Current listings</h2>
      {user.auctions.length === 0 ? (
        <p className="text-sm text-paper-dim">No live listings right now.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {user.auctions.map((a) => (
            <AuctionCard
              key={a.id}
              auction={{
                id: a.id,
                title: a.title,
                startingPrice: a.startingPrice,
                currentBid: a.currentBid,
                endsAt: a.endsAt,
                images: a.images,
                bids: a.bids,
                seller: { username: user.username },
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="font-mono text-lg font-bold text-gavel">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-paper-dim">{label}</p>
    </div>
  );
}

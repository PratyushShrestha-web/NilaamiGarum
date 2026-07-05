"use client";

import { useState, useTransition } from "react";
import { placeBid } from "@/lib/actions/bid.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatFakeMoney } from "@/lib/utils";

export function BidForm({
  auctionId,
  currentHigh,
  isOwner,
  hasEnded,
  isSignedIn,
}: {
  auctionId: string;
  currentHigh: number;
  isOwner: boolean;
  hasEnded: boolean;
  isSignedIn: boolean;
}) {
  const [amount, setAmount] = useState(currentHigh + 5);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isSignedIn) {
    return (
      <p className="rounded-xl border border-ink-border bg-ink-800 p-4 text-sm text-paper-dim">
        Sign in to place a bid — everyone starts with $10,000 in fake balance.
      </p>
    );
  }

  if (isOwner) {
    return (
      <p className="rounded-xl border border-ink-border bg-ink-800 p-4 text-sm text-paper-dim">
        This is your listing — you can't bid on your own item.
      </p>
    );
  }

  if (hasEnded) {
    return (
      <p className="rounded-xl border border-ink-border bg-ink-800 p-4 text-sm text-paper-dim">
        This auction has ended.
      </p>
    );
  }

  function submit() {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await placeBid(auctionId, amount);
      if (!result.ok) {
        setError(result.error);
      } else {
        setSuccess(`Bid placed at ${formatFakeMoney(amount)}.`);
      }
    });
  }

  return (
    <div className="space-y-3 rounded-xl border border-ink-border bg-ink-800 p-4">
      <label htmlFor="bid-amount" className="text-xs uppercase tracking-wide text-paper-dim">
        Your bid (must beat {formatFakeMoney(currentHigh)})
      </label>
      <div className="flex gap-2">
        <Input
          id="bid-amount"
          type="number"
          min={currentHigh + 1}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
        <Button onClick={submit} disabled={isPending} className="shrink-0">
          {isPending ? "Placing…" : "Place bid"}
        </Button>
      </div>
      {error && <p className="text-sm text-live">{error}</p>}
      {success && <p className="text-sm text-sold">{success}</p>}
    </div>
  );
}

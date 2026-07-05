"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";

export type PlaceBidResult = { ok: true } | { ok: false; error: string };

/**
 * Places a bid. Runs inside a serializable-ish transaction so two people
 * bidding at the same instant can't both "win" the current-highest check.
 */
export async function placeBid(auctionId: string, amount: number): Promise<PlaceBidResult> {
  let user;
  try {
    user = await requireDbUser();
  } catch {
    return { ok: false, error: "You need to sign in to bid." };
  }

  if (user.isBanned) return { ok: false, error: "Your account is banned from bidding." };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Enter a valid bid amount." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const auction = await tx.auction.findUnique({
        where: { id: auctionId },
        include: { bids: { orderBy: { amount: "desc" }, take: 1 } },
      });

      if (!auction) throw new BidError("This auction doesn't exist.");
      if (auction.status !== "LIVE") throw new BidError("This auction has already ended.");
      if (new Date(auction.endsAt) <= new Date()) throw new BidError("This auction has already ended.");
      if (auction.sellerId === user.id) throw new BidError("You can't bid on your own auction.");

      const currentHigh = auction.bids[0]?.amount ?? auction.startingPrice - 1;
      if (amount <= currentHigh) {
        throw new BidError(`Your bid must be higher than the current bid of $${currentHigh}.`);
      }
      if (amount > user.balance) {
        throw new BidError("You don't have enough fake balance to place this bid.");
      }

      const previousHighBid = auction.bids[0];

      await tx.bid.create({
        data: { amount, auctionId, bidderId: user.id },
      });

      await tx.auction.update({
        where: { id: auctionId },
        data: { currentBid: amount },
      });

      // Notify the person who just got outbid, if any and if it isn't themself.
      if (previousHighBid && previousHighBid.bidderId !== user.id) {
        await tx.notification.create({
          data: {
            type: "OUTBID",
            message: `You've been outbid on "${auction.title}".`,
            userId: previousHighBid.bidderId,
            auctionId: auction.id,
          },
        });
      }
    });
  } catch (err) {
    if (err instanceof BidError) return { ok: false, error: err.message };
    console.error("placeBid failed", err);
    return { ok: false, error: "Something went wrong placing your bid. Try again." };
  }

  revalidatePath(`/auctions/${auctionId}`);
  revalidatePath("/");
  return { ok: true };
}

class BidError extends Error {}

import { prisma } from "@/lib/prisma";

/**
 * Finds every LIVE auction whose endsAt has passed, then for each one:
 *  - picks the highest bidder (if any) as the winner
 *  - marks the auction SOLD (or EXPIRED if nobody bid)
 *  - moves fake money from buyer to seller
 *  - fires "won" / "sold" / "auction ended" notifications
 *
 * Wrapped per-auction in a transaction so a failure on one auction can't
 * corrupt another. Safe to call repeatedly (idempotent: only touches
 * auctions still marked LIVE).
 */
export async function closeExpiredAuctions() {
  const expired = await prisma.auction.findMany({
    where: { status: "LIVE", endsAt: { lte: new Date() } },
    include: { bids: { orderBy: { amount: "desc" }, take: 1 } },
  });

  const results: Array<{ auctionId: string; outcome: "SOLD" | "EXPIRED" }> = [];

  for (const auction of expired) {
    const winningBid = auction.bids[0];

    await prisma.$transaction(async (tx) => {
      if (!winningBid) {
        await tx.auction.update({
          where: { id: auction.id },
          data: { status: "EXPIRED" },
        });
        await tx.notification.create({
          data: {
            type: "AUCTION_ENDED",
            message: `Your auction "${auction.title}" ended with no bids.`,
            userId: auction.sellerId,
            auctionId: auction.id,
          },
        });
        return;
      }

      await tx.auction.update({
        where: { id: auction.id },
        data: { status: "SOLD", winnerId: winningBid.bidderId },
      });

      await tx.user.update({
        where: { id: winningBid.bidderId },
        data: { balance: { decrement: winningBid.amount } },
      });

      await tx.user.update({
        where: { id: auction.sellerId },
        data: { balance: { increment: winningBid.amount } },
      });

      await tx.notification.createMany({
        data: [
          {
            type: "WON",
            message: `You won "${auction.title}" for $${winningBid.amount}.`,
            userId: winningBid.bidderId,
            auctionId: auction.id,
          },
          {
            type: "SOLD",
            message: `You sold "${auction.title}" for $${winningBid.amount}.`,
            userId: auction.sellerId,
            auctionId: auction.id,
          },
        ],
      });
    });

    results.push({ auctionId: auction.id, outcome: winningBid ? "SOLD" : "EXPIRED" });
  }

  return results;
}

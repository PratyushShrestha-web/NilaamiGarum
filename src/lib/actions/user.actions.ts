"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";

export async function getDashboardData() {
  const user = await requireDbUser();

  const [won, created, biddingOn, notifications] = await Promise.all([
    prisma.auction.findMany({
      where: { status: "SOLD", winnerId: user.id },
      include: { images: true, seller: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.auction.findMany({
      where: { sellerId: user.id },
      include: { images: true, bids: true, seller: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.auction.findMany({
      where: {
        status: "LIVE",
        bids: { some: { bidderId: user.id } },
        NOT: { sellerId: user.id },
      },
      include: { images: true, bids: { orderBy: { amount: "desc" }, take: 1 }, seller: true },
      orderBy: { endsAt: "asc" },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return { user, won, created, biddingOn, notifications };
}

export async function getProfileByUsername(username: string) {
  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      auctions: {
        where: { status: "LIVE" },
        include: { images: true, bids: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!user) return null;

  const [wonCount, soldCount] = await Promise.all([
    prisma.auction.count({ where: { winnerId: user.id, status: "SOLD" } }),
    prisma.auction.count({ where: { sellerId: user.id, status: "SOLD" } }),
  ]);

  return { user, wonCount, soldCount };
}

export async function markNotificationsRead() {
  const user = await requireDbUser();
  await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });
  revalidatePath("/dashboard");
}

// ── Admin ──────────────────────────────────────────────────────────

async function requireAdmin() {
  const user = await requireDbUser();
  if (!user.isAdmin) throw new Error("FORBIDDEN");
  return user;
}

export async function getAdminData() {
  await requireAdmin();
  const [auctions, users] = await Promise.all([
    prisma.auction.findMany({
      include: { seller: true, category: true, bids: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  return { auctions, users };
}

export async function adminRemoveAuction(auctionId: string) {
  await requireAdmin();
  await prisma.auction.update({ where: { id: auctionId }, data: { status: "REMOVED" } });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function adminSetBanStatus(userId: string, isBanned: boolean) {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { isBanned } });
  revalidatePath("/admin");
}

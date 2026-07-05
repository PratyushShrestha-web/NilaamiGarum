"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";
import { DURATION_OPTIONS } from "@/lib/utils";

const createAuctionSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(4000),
  categoryId: z.string().min(1),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR", "FOR_PARTS"]),
  startingPrice: z.coerce.number().int().min(1).max(1_000_000),
  durationHours: z.coerce.number().refine(
    (h) => DURATION_OPTIONS.some((o) => o.hours === h),
    "Invalid duration"
  ),
  imageUrls: z.array(z.string().url()).min(1).max(5),
});

export type CreateAuctionState = { error?: string } | undefined;

export async function createAuction(
  _prev: CreateAuctionState,
  formData: FormData
): Promise<CreateAuctionState> {
  const user = await requireDbUser();
  if (user.isBanned) return { error: "Your account is banned from listing items." };

  const raw = {
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    condition: formData.get("condition"),
    startingPrice: formData.get("startingPrice"),
    durationHours: formData.get("durationHours"),
    imageUrls: JSON.parse((formData.get("imageUrls") as string) || "[]"),
  };

  const parsed = createAuctionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid form data." };
  }

  const { title, description, categoryId, condition, startingPrice, durationHours, imageUrls } =
    parsed.data;

  const auction = await prisma.auction.create({
    data: {
      title,
      description,
      categoryId,
      condition,
      startingPrice,
      endsAt: new Date(Date.now() + durationHours * 60 * 60 * 1000),
      sellerId: user.id,
      images: {
        create: imageUrls.map((url, position) => ({ url, position })),
      },
    },
  });

  revalidatePath("/");
  redirect(`/auctions/${auction.id}`);
}

export async function getHomeFeed() {
  const [newest, endingSoon, popular, categories] = await Promise.all([
    prisma.auction.findMany({
      where: { status: "LIVE" },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { images: true, seller: true, bids: true, category: true },
    }),
    prisma.auction.findMany({
      where: { status: "LIVE" },
      orderBy: { endsAt: "asc" },
      take: 8,
      include: { images: true, seller: true, bids: true, category: true },
    }),
    prisma.auction.findMany({
      where: { status: "LIVE" },
      orderBy: { bids: { _count: "desc" } },
      take: 8,
      include: { images: true, seller: true, bids: true, category: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return { newest, endingSoon, popular, categories };
}

export type AuctionSearchParams = {
  q?: string;
  category?: string;
  sort?: "newest" | "ending_soon" | "highest_bid" | "price";
};

export async function searchAuctions(params: AuctionSearchParams) {
  const { q, category, sort = "newest" } = params;

  const orderBy =
    sort === "ending_soon"
      ? { endsAt: "asc" as const }
      : sort === "highest_bid"
      ? { currentBid: "desc" as const }
      : sort === "price"
      ? { startingPrice: "asc" as const }
      : { createdAt: "desc" as const };

  return prisma.auction.findMany({
    where: {
      status: "LIVE",
      ...(category ? { category: { slug: category } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { seller: { username: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy,
    include: { images: true, seller: true, bids: true, category: true },
    take: 60,
  });
}

export async function getAuctionById(id: string) {
  const auction = await prisma.auction.findUnique({
    where: { id },
    include: {
      images: { orderBy: { position: "asc" } },
      seller: true,
      category: true,
      bids: { orderBy: { amount: "desc" }, include: { bidder: true } },
    },
  });

  if (auction) {
    await prisma.auction.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    }).catch(() => {});
  }

  return auction;
}

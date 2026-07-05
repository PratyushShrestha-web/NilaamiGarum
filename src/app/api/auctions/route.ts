import { NextRequest, NextResponse } from "next/server";
import { searchAuctions } from "@/lib/actions/auction.actions";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";
import { DURATION_OPTIONS } from "@/lib/utils";

// GET /api/auctions?q=&category=&sort=
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const auctions = await searchAuctions({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    sort: (searchParams.get("sort") as any) ?? undefined,
  });
  return NextResponse.json({ auctions });
}

// POST /api/auctions — JSON alternative to the create-auction server action,
// useful for programmatic clients / testing. Same validation rules apply.
export async function POST(req: NextRequest) {
  let user;
  try {
    user = await requireDbUser();
  } catch {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (user.isBanned) {
    return NextResponse.json({ error: "Your account is banned from listing items." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });

  const { title, description, categoryId, condition, startingPrice, durationHours, imageUrls } = body;

  if (!title || !description || !categoryId || !condition || !startingPrice || !durationHours) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (!Array.isArray(imageUrls) || imageUrls.length < 1 || imageUrls.length > 5) {
    return NextResponse.json({ error: "Provide between 1 and 5 image URLs." }, { status: 400 });
  }
  if (!DURATION_OPTIONS.some((o) => o.hours === Number(durationHours))) {
    return NextResponse.json({ error: "Invalid duration." }, { status: 400 });
  }

  const auction = await prisma.auction.create({
    data: {
      title,
      description,
      categoryId,
      condition,
      startingPrice: Number(startingPrice),
      endsAt: new Date(Date.now() + Number(durationHours) * 60 * 60 * 1000),
      sellerId: user.id,
      images: { create: imageUrls.map((url: string, position: number) => ({ url, position })) },
    },
  });

  return NextResponse.json({ auction }, { status: 201 });
}

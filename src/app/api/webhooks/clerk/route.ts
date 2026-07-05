import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";

const STARTING_BALANCE = Number(process.env.STARTING_BALANCE ?? 10000);

// Configure this route's URL (https://yourapp.vercel.app/api/webhooks/clerk)
// in the Clerk Dashboard -> Webhooks, subscribed to user.created / user.updated
// / user.deleted. This is what actually grants the starting $10,000 balance.
export async function POST(req: NextRequest) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured." }, { status: 500 });
  }

  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers." }, { status: 400 });
  }

  const payload = await req.text();
  const wh = new Webhook(secret);

  let event: any;
  try {
    event = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const { type, data } = event;

  if (type === "user.created" || type === "user.updated") {
    const email = data.email_addresses?.[0]?.email_address ?? `${data.id}@unknown.local`;
    const username =
      data.username ?? email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "");

    await prisma.user.upsert({
      where: { clerkId: data.id },
      update: {
        email,
        avatarUrl: data.image_url,
      },
      create: {
        clerkId: data.id,
        username,
        email,
        avatarUrl: data.image_url,
        balance: STARTING_BALANCE,
      },
    });
  }

  if (type === "user.deleted") {
    await prisma.user.deleteMany({ where: { clerkId: data.id } });
  }

  return NextResponse.json({ received: true });
}

import { NextRequest, NextResponse } from "next/server";
import { closeExpiredAuctions } from "@/lib/close-expired-auctions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Vercel Cron calls this on the schedule set in vercel.json, sending
// `Authorization: Bearer ${CRON_SECRET}`. Reject anything else so this
// endpoint can't be used to spam-close auctions from outside.
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = await closeExpiredAuctions();
  return NextResponse.json({ closed: results.length, results });
}

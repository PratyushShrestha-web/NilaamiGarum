import { NextRequest, NextResponse } from "next/server";
import { placeBid } from "@/lib/actions/bid.actions";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const amount = Number(body?.amount);

  if (!amount) {
    return NextResponse.json({ ok: false, error: "Missing bid amount." }, { status: 400 });
  }

  const result = await placeBid(id, amount);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

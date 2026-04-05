import { NextResponse } from "next/server";
import { getCacheHitRate } from "@/lib/dashboard-queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") || "30", 10);
    return NextResponse.json(getCacheHitRate(days));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

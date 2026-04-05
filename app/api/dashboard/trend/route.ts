import { NextResponse } from "next/server";
import { getDailyTrend } from "@/lib/dashboard-queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") || "90", 10);
    return NextResponse.json(getDailyTrend(days));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

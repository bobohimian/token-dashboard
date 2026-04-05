import { NextResponse } from "next/server";
import { getTopSessions } from "@/lib/dashboard-queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(getTopSessions());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

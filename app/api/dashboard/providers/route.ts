import { NextResponse } from "next/server";
import { getProviderBreakdown } from "@/lib/dashboard-queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(getProviderBreakdown());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

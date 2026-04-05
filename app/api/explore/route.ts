import { NextResponse } from "next/server";
import { runExploreQuery } from "@/lib/views";
import type { QueryConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const config: QueryConfig = await req.json();
    const result = runExploreQuery(config);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

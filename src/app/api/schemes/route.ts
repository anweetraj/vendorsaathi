import { NextResponse } from "next/server";
import { listSchemes } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const schemes = await listSchemes();
    return NextResponse.json({ schemes, count: schemes.length });
  } catch (err) {
    console.error("GET /api/schemes error:", err);
    return NextResponse.json(
      { error: "Failed to fetch government schemes" },
      { status: 500 }
    );
  }
}

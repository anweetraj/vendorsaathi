import { NextResponse } from "next/server";
import { listSchemes } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const schemes = await listSchemes();
  return NextResponse.json({ schemes, count: schemes.length });
}

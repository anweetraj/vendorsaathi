import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { listGrievances, serializeGrievance } from "@/lib/data";
import { createGrievanceSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

async function generateTicketCode(): Promise<string> {
  const existing = await prisma.grievance.findMany({
    select: { ticketCode: true },
  });
  let maxNum = 100;
  for (const row of existing) {
    const match = row.ticketCode.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GRV-${maxNum + 1}`;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const grievances = await listGrievances({
      status: searchParams.get("status"),
      category: searchParams.get("category"),
      search: searchParams.get("search"),
    });
    return NextResponse.json({ grievances, count: grievances.length });
  } catch (err) {
    console.error("GET /api/grievances error:", err);
    return NextResponse.json(
      { error: "Failed to fetch grievances" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const parsed = createGrievanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: parsed.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    const ticketCode = await generateTicketCode();
    let matchedVendorId: string | null = null;
    const normalizedCode = parsed.data.vendorCode?.trim().toUpperCase() || null;

    if (normalizedCode) {
      const found = await prisma.vendor.findUnique({
        where: { vendorCode: normalizedCode },
        select: { id: true },
      });
      matchedVendorId = found?.id ?? null;
    }

    const grievance = await prisma.grievance.create({
      data: {
        ticketCode,
        vendorName: parsed.data.vendorName,
        vendorCode: normalizedCode,
        vendorId: matchedVendorId,
        zone: parsed.data.zone,
        category: parsed.data.category,
        description: parsed.data.description,
        status: "OPEN",
      },
    });

    return NextResponse.json(
      { grievance: serializeGrievance(grievance) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/grievances error:", err);
    return NextResponse.json(
      { error: "Failed to submit grievance" },
      { status: 500 }
    );
  }
}

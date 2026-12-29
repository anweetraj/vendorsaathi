import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { listVendors, serializeVendor } from "@/lib/data";
import { createVendorSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

async function generateVendorCode(): Promise<string> {
  const existing = await prisma.vendor.findMany({
    select: { vendorCode: true },
  });
  let maxNum = 0;
  for (const row of existing) {
    const match = row.vendorCode.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const nextNum = Math.max(maxNum + 1, 1);
  return `VND-BLR-2026-${String(nextNum).padStart(3, "0")}`;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const vendors = await listVendors({
      search: searchParams.get("search"),
      category: searchParams.get("category"),
      zone: searchParams.get("zone"),
      status: searchParams.get("status"),
    });
    return NextResponse.json({ vendors, count: vendors.length });
  } catch (err) {
    console.error("GET /api/vendors error:", err);
    return NextResponse.json(
      { error: "Failed to fetch vendors" },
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

  const parsed = createVendorSchema.safeParse(body);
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
    const vendorCode = await generateVendorCode();
    const vendor = await prisma.vendor.create({
      data: {
        vendorCode,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        aadhaarLast4: parsed.data.aadhaarLast4,
        stallName: parsed.data.stallName,
        category: parsed.data.category,
        zone: parsed.data.zone,
        landmark: parsed.data.landmark ? parsed.data.landmark : null,
        operatingHours: parsed.data.operatingHours,
        yearsActive: parsed.data.yearsActive ?? 1,
        fssaiRegistered: parsed.data.fssaiRegistered ?? false,
        status: "PENDING",
        svanidhiEligible: true,
      },
    });

    return NextResponse.json(
      { vendor: serializeVendor(vendor) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/vendors error:", err);
    return NextResponse.json(
      { error: "Failed to create vendor registration" },
      { status: 500 }
    );
  }
}

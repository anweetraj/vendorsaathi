import { NextRequest, NextResponse } from "next/server";
import { createVendorSafe, listVendors } from "@/lib/data";
import { createVendorSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const vendors = await listVendors({
    search: searchParams.get("search"),
    category: searchParams.get("category"),
    zone: searchParams.get("zone"),
    status: searchParams.get("status"),
  });
  return NextResponse.json({ vendors, count: vendors.length });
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

  const { vendor, source } = await createVendorSafe({
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    phoneVerified: parsed.data.phoneVerified ?? false,
    aadhaarLast4: parsed.data.aadhaarLast4,
    stallName: parsed.data.stallName,
    category: parsed.data.category,
    zone: parsed.data.zone,
    landmark: parsed.data.landmark ? parsed.data.landmark : null,
    operatingHours: parsed.data.operatingHours,
    yearsActive: parsed.data.yearsActive ?? 1,
    fssaiRegistered: parsed.data.fssaiRegistered ?? false,
  });

  return NextResponse.json(
    { vendor, source },
    { status: 201, headers: { "x-data-source": source } }
  );
}

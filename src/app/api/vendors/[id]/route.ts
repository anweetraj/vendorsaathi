import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeVendor } from "@/lib/data";
import { updateVendorSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

async function findVendor(idOrCode: string) {
  return prisma.vendor.findFirst({
    where: {
      OR: [{ id: idOrCode }, { vendorCode: idOrCode }],
    },
  });
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const vendor = await findVendor(id);
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    return NextResponse.json({ vendor: serializeVendor(vendor) });
  } catch (err) {
    console.error("GET /api/vendors/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch vendor" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const parsed = updateVendorSchema.safeParse(body);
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
    const { id } = await context.params;
    const existing = await findVendor(id);
    if (!existing) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    const updated = await prisma.vendor.update({
      where: { id: existing.id },
      data: parsed.data,
    });

    return NextResponse.json({ vendor: serializeVendor(updated) });
  } catch (err) {
    console.error("PATCH /api/vendors/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update vendor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await findVendor(id);
    if (!existing) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    await prisma.vendor.delete({ where: { id: existing.id } });
    return NextResponse.json({ deleted: true, id: existing.id });
  } catch (err) {
    console.error("DELETE /api/vendors/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete vendor" },
      { status: 500 }
    );
  }
}

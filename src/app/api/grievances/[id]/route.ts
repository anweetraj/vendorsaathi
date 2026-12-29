import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeGrievance } from "@/lib/data";
import { updateGrievanceSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

async function findGrievance(idOrCode: string) {
  return prisma.grievance.findFirst({
    where: {
      OR: [{ id: idOrCode }, { ticketCode: idOrCode.toUpperCase() }],
    },
  });
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const grievance = await findGrievance(id);
    if (!grievance) {
      return NextResponse.json(
        { error: "Grievance not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ grievance: serializeGrievance(grievance) });
  } catch (err) {
    console.error("GET /api/grievances/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch grievance" },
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

  const parsed = updateGrievanceSchema.safeParse(body);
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
    const existing = await findGrievance(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Grievance not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.grievance.update({
      where: { id: existing.id },
      data: parsed.data,
    });

    return NextResponse.json({ grievance: serializeGrievance(updated) });
  } catch (err) {
    console.error("PATCH /api/grievances/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update grievance" },
      { status: 500 }
    );
  }
}

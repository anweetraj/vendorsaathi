import { NextRequest, NextResponse } from "next/server";
import { findGrievanceSafe, updateGrievanceSafe } from "@/lib/data";
import { updateGrievanceSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const grievance = await findGrievanceSafe(id);
  if (!grievance) {
    return NextResponse.json(
      { error: "Grievance not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ grievance });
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

  const { id } = await context.params;
  const { grievance, source } = await updateGrievanceSafe(id, parsed.data);
  if (!grievance) {
    return NextResponse.json(
      { error: "Grievance not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { grievance, source },
    { headers: { "x-data-source": source } }
  );
}

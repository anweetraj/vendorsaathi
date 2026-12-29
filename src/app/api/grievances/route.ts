import { NextRequest, NextResponse } from "next/server";
import { createGrievanceSafe, listGrievances } from "@/lib/data";
import { createGrievanceSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const grievances = await listGrievances({
    status: searchParams.get("status"),
    category: searchParams.get("category"),
    search: searchParams.get("search"),
  });
  return NextResponse.json({ grievances, count: grievances.length });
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

  const { grievance, source } = await createGrievanceSafe({
    vendorName: parsed.data.vendorName,
    vendorCode: parsed.data.vendorCode,
    zone: parsed.data.zone,
    category: parsed.data.category,
    description: parsed.data.description,
  });

  return NextResponse.json(
    { grievance, source },
    { status: 201, headers: { "x-data-source": source } }
  );
}

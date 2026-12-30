import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyOtpSchema } from "@/lib/validators";
import { verifyOtpChallenge } from "@/lib/otpStore";

export const dynamic = "force-dynamic";

const verifyBodySchema = verifyOtpSchema.extend({
  token: z.string().min(10, "Please click Send OTP first"),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = verifyBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Enter a valid 6-digit OTP",
      },
      { status: 400 }
    );
  }

  const check = verifyOtpChallenge(
    parsed.data.phone,
    parsed.data.otp,
    parsed.data.token
  );

  if (!check.valid) {
    return NextResponse.json(
      { verified: false, error: check.reason || "Invalid OTP" },
      { status: 400 }
    );
  }

  return NextResponse.json({ verified: true, phone: parsed.data.phone });
}

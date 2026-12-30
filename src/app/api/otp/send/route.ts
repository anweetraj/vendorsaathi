import { NextRequest, NextResponse } from "next/server";
import { sendOtpSchema } from "@/lib/validators";
import { generateOtpChallenge } from "@/lib/otpStore";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = sendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Enter a valid mobile number",
      },
      { status: 400 }
    );
  }

  const { otp, token, expiresAt } = generateOtpChallenge(parsed.data.phone);

  // Note: No paid SMS gateway is configured in this demo portal, so demoOtp
  // is returned to show on-screen for testing while still verifying via HMAC.
  return NextResponse.json(
    {
      sent: true,
      token,
      expiresAt,
      demoOtp: otp,
      message: "OTP sent to your mobile number (Demo mode).",
    },
    { status: 200 }
  );
}

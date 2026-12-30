import crypto from "crypto";

const OTP_SECRET =
  process.env.OTP_SECRET || "vendorsaathi-local-otp-hmac-key-2026";
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface OtpTokenPayload {
  phone: string;
  hash: string;
  exp: number;
}

function hashOtp(phone: string, otp: string): string {
  return crypto
    .createHmac("sha256", OTP_SECRET)
    .update(`${phone}:${otp}`)
    .digest("hex");
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", OTP_SECRET)
    .update(payloadB64)
    .digest("base64url");
}

/**
 * Generates a 6-digit OTP and a stateless signed token valid for 5 minutes.
 * Works identically on localhost and multi-instance Vercel serverless.
 */
export function generateOtpChallenge(phone: string): {
  otp: string;
  token: string;
  expiresAt: string;
} {
  const otp = String(crypto.randomInt(100000, 1000000));
  const exp = Date.now() + OTP_TTL_MS;
  const payload: OtpTokenPayload = {
    phone,
    hash: hashOtp(phone, otp),
    exp,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = signPayload(payloadB64);
  return {
    otp,
    token: `${payloadB64}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyOtpChallenge(
  phone: string,
  otp: string,
  token: string
): { valid: boolean; reason?: string } {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, reason: "Invalid verification token. Please resend OTP." };
  }
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);

  try {
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, reason: "Verification token tampered. Please resend OTP." };
    }

    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as OtpTokenPayload;

    if (Date.now() > payload.exp) {
      return { valid: false, reason: "OTP expired. Please request a new OTP." };
    }
    if (payload.phone !== phone) {
      return {
        valid: false,
        reason: "Mobile number changed. Please resend OTP to the new number.",
      };
    }

    const providedHash = Buffer.from(hashOtp(phone, otp));
    const storedHash = Buffer.from(payload.hash);
    if (
      providedHash.length !== storedHash.length ||
      !crypto.timingSafeEqual(providedHash, storedHash)
    ) {
      return { valid: false, reason: "Incorrect 6-digit OTP. Please try again." };
    }

    return { valid: true };
  } catch {
    return { valid: false, reason: "Could not verify OTP. Please resend OTP." };
  }
}

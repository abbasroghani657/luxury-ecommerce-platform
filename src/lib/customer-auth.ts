import crypto from "node:crypto";
import { cookies } from "next/headers";

export const CUSTOMER_SESSION_COOKIE = "anon_customer_session";

const SECRET =
  process.env.ADMIN_SESSION_SECRET || "anon_customer_dev_secret_change_me";

interface OtpRecord {
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

const globalForOtp = globalThis as unknown as {
  __anonCustomerOtpStore?: Map<string, OtpRecord>;
};

const otpStore: Map<string, OtpRecord> =
  globalForOtp.__anonCustomerOtpStore ||
  (globalForOtp.__anonCustomerOtpStore = new Map());

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`${email.toLowerCase()}|${otp}`)
    .digest("hex");
}

export function issueCustomerOtp(email: string): string {
  const normalized = email.trim().toLowerCase();
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(normalized, {
    otpHash: hashOtp(normalized, otp),
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    attempts: 0,
  });
  return otp;
}

export function verifyCustomerOtp(
  email: string,
  otp: string
): { ok: boolean; error?: string } {
  const normalized = email.trim().toLowerCase();
  const record = otpStore.get(normalized);
  if (!record) {
    return {
      ok: false,
      error: "No active verification code found. Please request a new code.",
    };
  }
  if (Date.now() > record.expiresAt) {
    otpStore.delete(normalized);
    return {
      ok: false,
      error: "Verification code expired. Please request a new one.",
    };
  }
  if (record.attempts >= 5) {
    otpStore.delete(normalized);
    return {
      ok: false,
      error: "Too many incorrect attempts. Please request a new code.",
    };
  }

  record.attempts += 1;
  const candidate = hashOtp(normalized, otp.trim());
  if (
    candidate.length !== record.otpHash.length ||
    !crypto.timingSafeEqual(
      Buffer.from(candidate),
      Buffer.from(record.otpHash)
    )
  ) {
    return {
      ok: false,
      error: "Incorrect verification code. Please check your inbox.",
    };
  }

  otpStore.delete(normalized);
  return { ok: true };
}

export function signCustomerSession(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyCustomerSessionToken(token?: string): string | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("base64url");
  if (
    sig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.email;
  } catch {
    return null;
  }
}

export async function getVerifiedCustomerEmail(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;
  return verifyCustomerSessionToken(token);
}

export function hashCustomerPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyCustomerPassword(
  password: string,
  storedHash: string
): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

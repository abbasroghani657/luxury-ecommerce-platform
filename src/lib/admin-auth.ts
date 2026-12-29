import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "anon_admin_session";

function getSigningSecret(): string {
  const pw = process.env.ADMIN_PASSWORD || "admin123";
  return process.env.ADMIN_SESSION_SECRET || `anon_hmac_secret_${pw}`;
}

export function createAdminSessionToken(): string {
  const payload = "anon_admin_v1";
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token?: string): boolean {
  if (!token || !token.includes(".")) return false;
  const expected = createAdminSessionToken();
  try {
    return crypto.timingSafeEqual(
      Buffer.from(token),
      Buffer.from(expected)
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(): Promise<NextResponse | null> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Unauthorized admin request" },
      { status: 401 }
    );
  }
  return null;
}

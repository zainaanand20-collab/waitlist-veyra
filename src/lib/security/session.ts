import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "veyra_member_session";
const MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days

function getSecret(): string {
  const s = process.env.OTP_PEPPER;
  if (!s) throw new Error("Missing OTP_PEPPER in server environment.");
  return s;
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

/**
 * Sets an HttpOnly, SameSite=Lax HMAC-signed session cookie identifying the verified member.
 * Prevents clients from forging or swapping another member's ID.
 */
export async function setMemberSessionCookie(memberId: string): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const payload = `${memberId}.${exp}`;
  const token = `${payload}.${sign(payload)}`;
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function getMemberSessionId(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [memberId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!memberId || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  const expected = sign(`${memberId}.${expStr}`);
  if (!safeEqual(sig, expected)) return null;
  return memberId;
}

export async function clearMemberSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

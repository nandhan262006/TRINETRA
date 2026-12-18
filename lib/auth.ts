import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";

const COOKIE_NAME = "trinetra_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
}

async function sha256Hex(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function getPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password ? password : null;
}

async function getSecret(): Promise<string | null> {
  const password = getPassword();
  if (!password) return null;
  return process.env.ADMIN_SESSION_SECRET?.trim() || password;
}

export async function createSession(): Promise<void> {
  const secret = await getSecret();
  if (!secret) throw new Error("ADMIN_PASSWORD is not configured on the server.");
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `admin.${exp}`;
  const sig = await sign(payload, secret);
  (await cookies()).set(COOKIE_NAME, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return false;
  const [prefix, exp, sig] = raw.split(".");
  if (!prefix || !exp || !sig || prefix !== "admin") return false;
  const expiry = Number(exp);
  if (!Number.isFinite(expiry)) return false;
  await connection();
  if (expiry < Date.now()) return false;
  const secret = await getSecret();
  if (!secret) return false;
  return safeEqual(sig, await sign(`${prefix}.${exp}`, secret));
}

export async function verifyPassword(input: string): Promise<boolean> {
  const expected = getPassword();
  if (!expected) return false;
  return safeEqual(await sha256Hex(input), await sha256Hex(expected));
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

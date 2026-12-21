import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { env } from "./env";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "yonetim";
const key = () => new TextEncoder().encode(env.APP_SECRET);

/** "scrypt:<salt hex>:<hash hex>". Ayraç iki nokta: .env dosyalarında "$" değişken olarak genişletilir. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, saltHex, hashHex] = stored.split(":");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(expected, actual);
}

export async function startAdminSession(email: string) {
  const token = await new SignJWT({ role: "ADMIN" }).setProtectedHeader({ alg: "HS256" }).setSubject(email).setIssuedAt().setExpirationTime("12h").sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/yonetim", maxAge: 60 * 60 * 12 });
}

export async function endAdminSession() {
  (await cookies()).delete({ name: COOKIE, path: "/yonetim" });
}

export async function getAdmin(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload.role === "ADMIN" && typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

/** Yönetim sayfaları ve eylemleri her istekte sunucuda bunu çağırır. */
export async function requireAdmin(): Promise<string> {
  const who = await getAdmin();
  if (!who) redirect("/yonetim/giris");
  return who;
}

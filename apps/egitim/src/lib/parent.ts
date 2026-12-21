import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { env } from "./env";
import { sendMail } from "./mail";

const COOKIE = "veli";
const key = () => new TextEncoder().encode(env.APP_SECRET);
const hash = (email: string, code: string) => createHash("sha256").update(`${env.APP_SECRET}:${email}:${code}`).digest("hex");

/** 6 haneli tek kullanımlık kod: 10 dakika geçerli, 5 deneme, 15 dakikada en fazla 3 kod. */
export async function requestCode(emailRaw: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = emailRaw.trim().toLowerCase();
  const recent = await db.loginCode.count({ where: { email, createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) } } });
  if (recent >= 3) return { ok: false, error: "Çok fazla kod istendi. 15 dakika sonra tekrar dene." };
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.loginCode.create({ data: { email, codeHash: hash(email, code), expiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
  await sendMail(email, `${env.NEXT_PUBLIC_BRAND} giriş kodun: ${code}`, `Giriş kodun: ${code}\n\nKod 10 dakika geçerlidir. Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.`);
  return { ok: true };
}

export async function verifyCode(emailRaw: string, code: string): Promise<boolean> {
  const email = emailRaw.trim().toLowerCase();
  const row = await db.loginCode.findFirst({ where: { email, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!row || row.attempts >= 5) return false;
  const a = Buffer.from(row.codeHash), b = Buffer.from(hash(email, code.trim()));
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await db.loginCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    return false;
  }
  await db.loginCode.update({ where: { id: row.id }, data: { usedAt: new Date() } });
  const parent = await db.parent.upsert({ where: { email }, create: { email }, update: {} });
  const token = await new SignJWT({ role: "PARENT" }).setProtectedHeader({ alg: "HS256" }).setSubject(parent.id).setIssuedAt().setExpirationTime("30d").sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return true;
}

export async function currentParent() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.role !== "PARENT" || typeof payload.sub !== "string") return null;
    return db.parent.findUnique({ where: { id: payload.sub } });
  } catch {
    return null;
  }
}

export async function requireParent(next: string) {
  const p = await currentParent();
  if (!p) redirect(`/giris?sonra=${encodeURIComponent(next)}`);
  return p;
}

export async function signOutParent() {
  (await cookies()).delete(COOKIE);
}

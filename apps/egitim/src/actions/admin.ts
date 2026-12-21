"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { requireAdmin, startAdminSession, endAdminSession, verifyPassword } from "@/lib/auth";

const attempts = new Map<string, { n: number; until: number }>();
export type LoginState = { error?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const a = attempts.get(email) ?? { n: 0, until: 0 };
  if (a.until > Date.now()) return { error: "Çok fazla deneme. 15 dakika sonra tekrar dene." };
  const ok = email === env.ADMIN_EMAIL.toLowerCase() && !!env.ADMIN_PASSWORD_HASH && (await verifyPassword(password, env.ADMIN_PASSWORD_HASH));
  if (!ok) {
    a.n += 1;
    if (a.n >= 5) { a.until = Date.now() + 15 * 60 * 1000; a.n = 0; }
    attempts.set(email, a);
    return { error: "E-posta ya da parola hatalı." };
  }
  attempts.delete(email);
  await startAdminSession(email);
  redirect("/yonetim");
}

export async function logout() {
  await endAdminSession();
  redirect("/yonetim/giris");
}

export async function createInvite(form: FormData) {
  const who = await requireAdmin();
  const note = String(form.get("note") ?? "").trim().slice(0, 100) || null;
  const code = `PILOT-${randomBytes(3).toString("hex").toUpperCase()}`;
  await db.inviteCode.create({ data: { code, note } });
  await db.auditLog.create({ data: { actor: who, action: "INVITE_CREATE", entity: "InviteCode", entityId: code } });
  revalidatePath("/yonetim");
}

export async function markShipped(form: FormData) {
  const who = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const tracking = String(form.get("tracking") ?? "").trim();
  if (!tracking) return;
  const s = await db.boxShipment.findUnique({ where: { id } });
  if (!s || s.status !== "PLANNED") return;
  await db.boxShipment.update({ where: { id }, data: { status: "SHIPPED", trackingNumber: tracking, shippedAt: new Date() } });
  await db.auditLog.create({ data: { actor: who, action: "BOX_SHIPPED", entity: "BoxShipment", entityId: id } });
  revalidatePath("/yonetim");
}

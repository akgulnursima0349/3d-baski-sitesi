"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { requireAdmin, startAdminSession, endAdminSession, verifyPassword } from "@/lib/auth";
import { findForbidden, ALLOWED_ACCESSORY_TYPES } from "@/lib/forbidden";
import { orderMachine, quoteMachine, type OrderStatus, type QuoteStatus } from "@baski/core/state";
import { parseTL } from "@baski/core/money";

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

async function audit(actor: string, action: string, entity: string, entityId: string, data?: object) {
  await db.auditLog.create({ data: { actor, action, entity, entityId, data: data ?? undefined } });
}

const offer = z.object({
  number: z.string(),
  price: z.string(),
  leadDays: z.coerce.number().int().min(1).max(60),
  note: z.string().trim().max(500).optional(),
  proof: z.enum(["on"]).optional(),
  validDays: z.coerce.number().int().min(1).max(30).default(7),
});

export type AdminState = { error?: string; ok?: string };

export async function sendOffer(_: AdminState, form: FormData): Promise<AdminState> {
  const who = await requireAdmin();
  const p = offer.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "Teslim süresi 1 ile 60 gün arasında olmalı." };
  const kurus = parseTL(p.data.price);
  if (kurus === null || kurus < env.MIN_ORDER_KURUS) return { error: "Fiyatı TL olarak yaz (en az asgari sipariş tutarı)." };
  const q = await db.quoteRequest.findUnique({ where: { number: p.data.number } });
  if (!q) return { error: "Teklif bulunamadı." };
  if (!quoteMachine.can(q.status as QuoteStatus, "OFFERED")) return { error: "Bu teklif bu aşamada fiyatlandırılamaz." };
  await db.quoteRequest.update({
    where: { id: q.id },
    data: { status: "OFFERED", offeredPriceKurus: kurus, offeredLeadDays: p.data.leadDays, offerNote: p.data.note || null, proofPrintNeeded: !!p.data.proof, offerExpiresAt: new Date(Date.now() + p.data.validDays * 86400000) },
  });
  await audit(who, "OFFER", "QuoteRequest", q.id, { kurus, leadDays: p.data.leadDays });
  revalidatePath("/yonetim", "layout");
  return { ok: "Teklif kaydedildi. Müşteriye teklif bağlantısını gönder." };
}

export async function setQuoteStatus(form: FormData) {
  const who = await requireAdmin();
  const number = String(form.get("number"));
  const to = String(form.get("to")) as QuoteStatus;
  const q = await db.quoteRequest.findUnique({ where: { number } });
  if (!q || !quoteMachine.can(q.status as QuoteStatus, to)) return;
  await db.quoteRequest.update({ where: { id: q.id }, data: { status: to } });
  await audit(who, `QUOTE_${to}`, "QuoteRequest", q.id);
  revalidatePath("/yonetim", "layout");
}

export async function advanceOrder(form: FormData) {
  const who = await requireAdmin();
  const id = String(form.get("id"));
  const to = String(form.get("to")) as OrderStatus;
  const o = await db.order.findUnique({ where: { id } });
  if (!o || !orderMachine.can(o.status as OrderStatus, to)) return;
  const carrier = String(form.get("carrier") ?? "").trim() || null;
  const tracking = String(form.get("tracking") ?? "").trim() || null;
  if (to === "SHIPPED" && (!carrier || !tracking)) return;
  const msg: Partial<Record<OrderStatus, string>> = { IN_PRODUCTION: "Üretime alındı", SHIPPED: `Kargoya verildi (${carrier} ${tracking})`, DELIVERED: "Teslim edildi", CANCELLED: "İptal edildi" };
  await db.order.update({ where: { id }, data: { status: to, ...(to === "SHIPPED" ? { carrier, trackingNumber: tracking } : {}), events: { create: { type: to, message: msg[to] ?? to, actor: who } } } });
  revalidatePath("/yonetim", "layout");
}

const product = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(3).max(120),
  slug: z.string().trim().regex(/^[a-z0-9-]{3,80}$/, "Kısa ad yalnızca küçük harf, rakam ve tire içerebilir"),
  categoryId: z.string().min(1),
  description: z.string().trim().min(10).max(3000),
  price: z.string(),
  material: z.enum(["PLA", "PETG", "ASA", "TPU", "PA_CF"]),
  sizeText: z.string().trim().min(1).max(80),
  leadTimeDays: z.coerce.number().int().min(1).max(30),
  licenseNote: z.string().trim().min(5, "Lisans notu zorunlu"),
  art: z.string().default("box"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#1f6feb"),
  isActive: z.enum(["on"]).optional(),
  isFeatured: z.enum(["on"]).optional(),
  isCustomMade: z.enum(["on"]).optional(),
  isLoadBearing: z.enum(["on"]).optional(),
  fireTested: z.enum(["on"]).optional(),
  allowedAccessoryType: z.string().optional(),
});

export async function saveProduct(_: AdminState, form: FormData): Promise<AdminState> {
  const who = await requireAdmin();
  const p = product.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Formu kontrol et" };
  const d = p.data;
  const kurus = parseTL(d.price);
  if (kurus === null || kurus <= 0) return { error: "Fiyatı TL olarak yaz." };
  const bad = findForbidden(`${d.name} ${d.description}`);
  if (bad.length) return { error: `Bu ürün kaydedilemez: "${bad.join('", "')}" ifadesi yasaklı ürünlere işaret ediyor.` };
  const cat = await db.category.findUnique({ where: { id: d.categoryId } });
  if (!cat) return { error: "Kategori bulunamadı." };
  const hunting = cat.featureFlag === "huntingAccessories";
  if (hunting && !ALLOWED_ACCESSORY_TYPES.includes(d.allowedAccessoryType as (typeof ALLOWED_ACCESSORY_TYPES)[number])) return { error: "Av ve atış kategorisinde izinli ürün türünü seçmen gerekiyor." };
  if (d.isLoadBearing && d.material === "PLA") return { error: "Yük taşıyan parçalar PLA ile basılamaz." };
  if (cat.slug === "arac-ici" && d.material === "PLA") return { error: "Araç içi ürünler PLA ile basılamaz (sıcakta yumuşar)." };
  if (d.isLoadBearing && d.isActive && !d.fireTested) return { error: "Yük taşıyan ürün, atış testi işaretlenmeden satışa açılamaz." };
  const existing = d.id ? await db.product.findUnique({ where: { id: d.id } }) : null;
  const data = {
    name: d.name, slug: d.slug, categoryId: d.categoryId, description: d.description, priceKurus: kurus, material: d.material, sizeText: d.sizeText,
    leadTimeDays: d.leadTimeDays, licenseNote: d.licenseNote, art: d.art, color: d.color, isActive: !!d.isActive, isFeatured: !!d.isFeatured,
    isCustomMade: !!d.isCustomMade, isLoadBearing: !!d.isLoadBearing, allowedAccessoryType: hunting ? d.allowedAccessoryType! : null,
    fireTestedAt: d.isLoadBearing && d.fireTested ? existing?.fireTestedAt ?? new Date() : null,
  };
  try {
    const saved = existing ? await db.product.update({ where: { id: existing.id }, data }) : await db.product.create({ data });
    await audit(who, existing ? "PRODUCT_UPDATE" : "PRODUCT_CREATE", "Product", saved.id, { priceKurus: kurus, isActive: data.isActive });
  } catch {
    return { error: "Bu kısa ad başka bir üründe kullanılıyor." };
  }
  revalidatePath("/", "layout");
  return { ok: "Ürün kaydedildi." };
}

"use server";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db, nextNumber } from "@/lib/db";
import { getCart } from "@/lib/cart";
import { payments } from "@/lib/payments";
import { env } from "@/lib/env";
import { LEGAL_VERSION } from "@/lib/legal";

const schema = z.object({
  fullName: z.string().trim().min(3, "Ad soyad gerekli").max(120),
  phone: z.string().trim().regex(/^[0-9 +()-]{10,20}$/, "Telefon numarasını kontrol et"),
  email: z.string().trim().email("E-posta adresini kontrol et").max(200),
  city: z.string().trim().min(2, "İl gerekli").max(60),
  district: z.string().trim().min(2, "İlçe gerekli").max(60),
  address: z.string().trim().min(10, "Açık adresi yaz").max(500),
  invoiceType: z.enum(["bireysel", "kurumsal"]),
  companyName: z.string().trim().max(200).optional(),
  taxNumber: z.string().trim().max(20).optional(),
  taxOffice: z.string().trim().max(100).optional(),
  preInfo: z.literal("on", { message: "Ön bilgilendirme formunu onayla" }),
  distanceSales: z.literal("on", { message: "Mesafeli satış sözleşmesini onayla" }),
}).refine((v) => v.invoiceType === "bireysel" || (v.companyName && v.taxNumber && /^\d{10,11}$/.test(v.taxNumber) && v.taxOffice), {
  message: "Kurumsal fatura için unvan, vergi dairesi ve 10 haneli vergi numarası gerekli", path: ["taxNumber"],
});

export type CheckoutState = { errors?: Record<string, string>; message?: string; values?: Record<string, string> };

export async function placeOrder(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const values = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors, values, message: "Lütfen işaretli alanları düzelt." };
  }
  const d = parsed.data;
  const { lines, totals: t } = await getCart();
  if (!lines.length) return { message: "Sepetin boş.", values };
  if (t.belowMinimum) return { message: "Sepet en düşük sipariş tutarının altında.", values };

  const number = await nextNumber("order");
  const now = new Date();
  const address = { fullName: d.fullName, phone: d.phone, city: d.city, district: d.district, line1: d.address };
  const order = await db.order.create({
    data: {
      number, accessToken: randomBytes(24).toString("base64url"), email: d.email.toLowerCase(), phone: d.phone, fullName: d.fullName,
      shippingAddress: address,
      billingAddress: d.invoiceType === "kurumsal" ? { ...address, type: "CORPORATE", companyName: d.companyName, taxNumber: d.taxNumber, taxOffice: d.taxOffice } : { ...address, type: "INDIVIDUAL" },
      subtotalKurus: t.subtotal, shippingKurus: t.shipping, totalKurus: t.total,
      paymentProvider: payments.name, preInfoAcceptedAt: now, distanceSalesAcceptedAt: now, legalDocVersion: LEGAL_VERSION,
      items: { create: lines.map((l) => ({ productId: l.productId, quoteId: l.quoteId, nameSnapshot: l.name, note: l.note, unitPriceKurus: l.unitPriceKurus, quantity: l.quantity, isCustomMade: l.isCustomMade })) },
      events: { create: { type: "CREATED", message: "Sipariş oluşturuldu, ödeme bekleniyor", actor: "müşteri" } },
    },
  });
  const session = await payments.createCheckout({
    reference: order.number, amountKurus: order.totalKurus, buyer: { name: d.fullName, email: d.email, phone: d.phone },
    items: lines.map((l) => ({ name: l.name, quantity: l.quantity, unitPriceKurus: l.unitPriceKurus })),
    callbackUrl: `${env.NEXT_PUBLIC_SITE_URL}/api/odeme/geri-donus`,
  });
  await db.order.update({ where: { id: order.id }, data: { paymentToken: session.token } });
  redirect(session.redirectUrl);
}

/** Deneme ödeme sayfasındaki düğmeler. Gerçek sağlayıcıda bu adım sağlayıcının sayfasında olur. */
export async function completeFakePayment(form: FormData) {
  const token = String(form.get("token") ?? "");
  const outcome = form.get("outcome") === "SUCCESS" ? "SUCCESS" : "FAILURE";
  await payments.complete(token, outcome);
  redirect(`/api/odeme/geri-donus?token=${encodeURIComponent(token)}`);
}

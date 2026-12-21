"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, nextNumber } from "@/lib/db";
import { env } from "@/lib/env";
import { currentParent } from "@/lib/parent";
import { payments } from "@/lib/payments";
import { sellable } from "@/lib/catalog";
import { ageInMonths } from "@/lib/schedule";
import { LEGAL_VERSION } from "@/lib/legal";

export type SubscribeState = { error?: string };

const schema = z.object({
  fullName: z.string().trim().min(3, "Adın soyadın gerekli").max(120),
  phone: z.string().trim().regex(/^[0-9 +()-]{10,20}$/, "Telefon numarasını kontrol et"),
  nickname: z.string().trim().min(2, "Takma ad gerekli").max(40),
  birthYearMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Doğum yılı ve ayını seç"),
  ageGroupSlug: z.string().min(1),
  needTags: z.array(z.string()).max(6),
  planSlug: z.string().min(1),
  city: z.string().trim().min(2, "İl / ilçe gerekli").max(80),
  address: z.string().trim().min(10, "Açık adresi yaz").max(500),
  inviteCode: z.string().trim().max(40).optional(),
  preInfo: z.literal("on", { message: "Ön bilgilendirme formunu onayla" }),
  agreement: z.literal("on", { message: "Abonelik sözleşmesini onayla" }),
});

export async function startSubscription(_: SubscribeState, form: FormData): Promise<SubscribeState> {
  if (env.EDUCATION_SUBSCRIPTION === "off") return { error: "Abonelik şu an kapalı. Bekleme listesine katılabilirsin." };
  const parent = await currentParent();
  if (!parent) redirect("/giris?sonra=/basla");
  const raw = { ...Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && k !== "needTags")), needTags: form.getAll("needTags").map(String) };
  const p = schema.safeParse(raw);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Formu kontrol et" };
  const d = p.data;

  const months = ageInMonths(d.birthYearMonth, new Date());
  if (months === null) return { error: "Doğum yılı ve ayını kontrol et." };
  const group = await db.ageGroup.findUnique({ where: { slug: d.ageGroupSlug }, include: { boxes: true } });
  if (!group || !group.isActive) return { error: "Yaş grubu bulunamadı." };
  if (!sellable(group.boxes)) return { error: `${group.name} kutuları henüz satışa hazır değil. Bekleme listesine katılabilirsin.` };
  const tags = await db.needTag.findMany({ where: { slug: { in: d.needTags }, isActive: true } });
  if (tags.length !== d.needTags.length) return { error: "Tercihleri kontrol et." };
  const plan = await db.subscriptionPlan.findUnique({ where: { slug: d.planSlug } });
  if (!plan || !plan.isActive || (plan.interval === "YEARLY" && !env.EDUCATION_YEARLY_PLAN)) return { error: "Bu plan şu an seçilemiyor." };

  let invite: string | null = null;
  if (env.EDUCATION_SUBSCRIPTION === "pilot") {
    const code = (d.inviteCode ?? "").toUpperCase();
    const row = code ? await db.inviteCode.findUnique({ where: { code } }) : null;
    if (!row || (row.usedAt && row.usedBy !== parent.id)) return { error: "Pilot döneminde abonelik geçerli bir davet koduyla başlatılıyor." };
    invite = row.code;
  }

  await db.parent.update({ where: { id: parent.id }, data: { fullName: d.fullName, phone: d.phone } });
  const child = await db.childProfile.create({ data: { parentId: parent.id, nickname: d.nickname, birthYearMonth: d.birthYearMonth, ageGroupSlug: group.slug, needTagSlugs: d.needTags } });
  const now = new Date();
  const number = await nextNumber("subscription");
  const sub = await db.subscription.create({
    data: {
      number, parentId: parent.id, childId: child.id, planId: plan.id, currentAgeGroupSlug: group.slug, inviteCode: invite,
      shippingAddress: { fullName: d.fullName, phone: d.phone, city: d.city, line1: d.address },
      preInfoAcceptedAt: now, agreementAcceptedAt: now, legalDocVersion: LEGAL_VERSION, paymentProvider: payments.name,
    },
  });
  const session = await payments.createCheckout({
    reference: sub.number, amountKurus: plan.priceKurus, buyer: { name: d.fullName, email: parent.email, phone: d.phone },
    items: [{ name: `${plan.name} abonelik, ${group.name}`, quantity: 1, unitPriceKurus: plan.priceKurus }],
    callbackUrl: `${env.NEXT_PUBLIC_SITE_URL}/api/odeme/geri-donus`,
  });
  await db.subscription.update({ where: { id: sub.id }, data: { paymentToken: session.token } });
  redirect(session.redirectUrl);
}

export async function completeFakePayment(form: FormData) {
  const token = String(form.get("token") ?? "");
  await payments.complete(token, form.get("outcome") === "SUCCESS" ? "SUCCESS" : "FAILURE");
  redirect(`/api/odeme/geri-donus?token=${encodeURIComponent(token)}`);
}

export async function cancelSubscription(form: FormData) {
  const parent = await currentParent();
  if (!parent) redirect("/giris?sonra=/hesabim");
  const id = String(form.get("id") ?? "");
  const sub = await db.subscription.findFirst({ where: { id, parentId: parent.id } });
  if (sub && ["ACTIVE", "PAUSED", "PAST_DUE", "PENDING"].includes(sub.status)) {
    // Gerçek ödeme kuruluşunda burada sağlayıcıdaki abonelik de iptal edilir (08).
    await db.subscription.update({ where: { id }, data: { status: "CANCELLED", cancelledAt: new Date() } });
    await db.auditLog.create({ data: { actor: parent.email, action: "SUB_CANCEL", entity: "Subscription", entityId: id } });
  }
  redirect("/hesabim?iptal=1");
}

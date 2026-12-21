import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { payments } from "@/lib/payments";
import { firstShipDate, addMonths } from "@/lib/schedule";
import { sendMail } from "@/lib/mail";

async function handle(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? (req.method === "POST" ? String((await req.formData()).get("token") ?? "") : "");
  const base = req.nextUrl.origin;
  const sub = token ? await db.subscription.findUnique({ where: { paymentToken: token }, include: { plan: true, child: true, parent: true } }) : null;
  if (!sub) return NextResponse.redirect(`${base}/basla?odeme=bulunamadi`, 303);
  if (sub.status !== "PENDING") return NextResponse.redirect(`${base}/hesabim`, 303);
  const r = await payments.retrieveCheckout(token);
  if (r.status !== "SUCCESS" || r.paidKurus !== sub.plan.priceKurus || r.reference !== sub.number) {
    await db.auditLog.create({ data: { actor: "sistem", action: r.status === "SUCCESS" ? "AMOUNT_MISMATCH" : "PAYMENT_FAILED", entity: "Subscription", entityId: sub.id, data: { paid: r.paidKurus } } });
    return NextResponse.redirect(`${base}/basla?odeme=basarisiz`, 303);
  }
  const now = new Date();
  const ship = firstShipDate(now, env.BOX_SHIP_DAY, env.MIN_PRODUCTION_DAYS);
  const updated = await db.subscription.updateMany({
    where: { id: sub.id, status: "PENDING" },
    data: { status: "ACTIVE", providerSubscriptionRef: r.paymentId, currentPeriodEnd: addMonths(now, sub.plan.interval === "YEARLY" ? 12 : 1) },
  });
  if (updated.count === 1) {
    await db.boxShipment.create({ data: { subscriptionId: sub.id, ageGroupSlug: sub.currentAgeGroupSlug, monthIndex: sub.nextBoxIndex, plannedFor: ship } });
    if (sub.inviteCode) await db.inviteCode.update({ where: { code: sub.inviteCode }, data: { usedAt: now, usedBy: sub.parentId } });
    await sendMail(sub.parent.email, "Aboneliğin başladı", `Merhaba,\n\n${sub.child.nickname} için aboneliğin başladı. İlk kutu ${ship.toLocaleDateString("tr-TR")} civarında kargoya verilecek.\n\nAboneliğini hesabından istediğin an tek tıkla iptal edebilirsin.`);
  }
  return NextResponse.redirect(`${base}/hesabim?yeni=1`, 303);
}

export const GET = handle;
export const POST = handle;

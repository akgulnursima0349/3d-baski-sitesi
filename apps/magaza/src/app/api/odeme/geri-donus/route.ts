import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { payments } from "@/lib/payments";
import { getCartId } from "@/lib/cart";

/** Ödeme sonrası dönüş. Sonuç her zaman sağlayıcıdan sunucu tarafında sorgulanır. */
async function handle(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? (req.method === "POST" ? String((await req.formData()).get("token") ?? "") : "");
  const base = req.nextUrl.origin;
  const order = token ? await db.order.findUnique({ where: { paymentToken: token } }) : null;
  if (!order) return NextResponse.redirect(`${base}/sepet?odeme=bulunamadi`, 303);
  const result = await payments.retrieveCheckout(token);
  const url = `${base}/siparis/${order.number}?t=${order.accessToken}`;
  if (order.status !== "PENDING_PAYMENT") return NextResponse.redirect(url, 303);

  if (result.status === "SUCCESS" && result.paidKurus === order.totalKurus && result.reference === order.number) {
    const updated = await db.order.updateMany({ where: { id: order.id, status: "PENDING_PAYMENT" }, data: { status: "PAID", paymentId: result.paymentId } });
    if (updated.count === 1) {
      const items = await db.orderItem.findMany({ where: { orderId: order.id, quoteId: { not: null } } });
      await db.$transaction([
        db.orderEvent.create({ data: { orderId: order.id, type: "PAID", message: `Ödeme alındı (${payments.name})`, actor: "sistem" } }),
        ...items.map((i) => db.quoteRequest.updateMany({ where: { id: i.quoteId!, status: "ACCEPTED" }, data: { status: "PAID" } })),
      ]);
      const cartId = await getCartId(false);
      if (cartId) await db.cartItem.deleteMany({ where: { cartId } });
    }
    return NextResponse.redirect(url, 303);
  }
  if (result.status === "SUCCESS") {
    await db.orderEvent.create({ data: { orderId: order.id, type: "AMOUNT_MISMATCH", message: `Tutar uyuşmazlığı: beklenen ${order.totalKurus}, gelen ${result.paidKurus}`, actor: "sistem" } });
  } else {
    await db.orderEvent.create({ data: { orderId: order.id, type: "PAYMENT_FAILED", message: "Ödeme başarısız", actor: "sistem" } });
  }
  return NextResponse.redirect(`${base}/sepet?odeme=basarisiz`, 303);
}

export const GET = handle;
export const POST = handle;

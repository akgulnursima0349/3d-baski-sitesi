"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { getCartId } from "@/lib/cart";
import { quoteMachine, type QuoteStatus } from "@baski/core/state";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

async function load(form: FormData) {
  const number = String(form.get("number") ?? "");
  const token = String(form.get("token") ?? "");
  const q = await db.quoteRequest.findUnique({ where: { number } });
  if (!q || !token || !same(token, q.accessToken)) throw new Error("Teklif bulunamadı");
  return q;
}

export async function acceptQuote(form: FormData) {
  const q = await load(form);
  if (q.status === "OFFERED" && q.offerExpiresAt && q.offerExpiresAt < new Date()) {
    await db.quoteRequest.update({ where: { id: q.id }, data: { status: "EXPIRED" } });
    redirect(`/teklif/${q.number}?t=${q.accessToken}`);
  }
  if (q.status === "OFFERED") {
    quoteMachine.assert(q.status as QuoteStatus, "ACCEPTED");
    await db.quoteRequest.update({ where: { id: q.id }, data: { status: "ACCEPTED" } });
  }
  if (q.status !== "OFFERED" && q.status !== "ACCEPTED") redirect(`/teklif/${q.number}?t=${q.accessToken}`);
  const cartId = (await getCartId(true))!;
  await db.cartItem.upsert({ where: { cartId_quoteId: { cartId, quoteId: q.id } }, create: { cartId, quoteId: q.id, quantity: 1 }, update: {} });
  revalidatePath("/", "layout");
  redirect("/sepet");
}

export async function rejectQuote(form: FormData) {
  const q = await load(form);
  if (quoteMachine.can(q.status as QuoteStatus, "REJECTED")) {
    await db.quoteRequest.update({ where: { id: q.id }, data: { status: "REJECTED" } });
  }
  redirect(`/teklif/${q.number}?t=${q.accessToken}`);
}

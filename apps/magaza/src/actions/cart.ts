"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCartId } from "@/lib/cart";
import { isFlagOn } from "@/lib/env";

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(50),
  note: z.string().trim().max(300).optional().transform((v) => v || null),
});

export type AddState = { ok?: boolean; error?: string };

export async function addToCart(_: AddState, form: FormData): Promise<AddState> {
  const parsed = addSchema.safeParse({ productId: form.get("productId"), quantity: form.get("quantity"), note: form.get("note") ?? undefined });
  if (!parsed.success) return { error: "Adet 1 ile 50 arasında olmalı." };
  const { productId, quantity, note } = parsed.data;
  const product = await db.product.findUnique({ where: { id: productId }, include: { category: true } });
  if (!product || !product.isActive || !isFlagOn(product.category.featureFlag)) return { error: "Bu ürün şu an satışta değil." };
  if (product.isLoadBearing && !product.fireTestedAt) return { error: "Bu ürün test aşamasında, henüz satışta değil." };
  const cartId = (await getCartId(true))!;
  const existing = await db.cartItem.findFirst({ where: { cartId, productId, note } });
  if (existing) await db.cartItem.update({ where: { id: existing.id }, data: { quantity: Math.min(50, existing.quantity + quantity) } });
  else await db.cartItem.create({ data: { cartId, productId, note, quantity } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function changeQuantity(form: FormData) {
  const id = String(form.get("itemId") ?? "");
  const delta = Number(form.get("delta"));
  const cartId = await getCartId(false);
  if (!cartId || !id || ![-1, 1].includes(delta)) return;
  const item = await db.cartItem.findFirst({ where: { id, cartId } });
  if (!item || item.quoteId) return;
  const q = Math.max(1, Math.min(50, item.quantity + delta));
  await db.cartItem.update({ where: { id }, data: { quantity: q } });
  revalidatePath("/", "layout");
}

export async function removeItem(form: FormData) {
  const id = String(form.get("itemId") ?? "");
  const cartId = await getCartId(false);
  if (!cartId || !id) return;
  await db.cartItem.deleteMany({ where: { id, cartId } });
  revalidatePath("/", "layout");
}

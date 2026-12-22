import "server-only";
import { cookies } from "next/headers";
import { db } from "./db";
import { env, isFlagOn } from "./env";

const COOKIE = "sepet";

export async function getCartId(create: boolean): Promise<string | null> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id && (await db.cart.findUnique({ where: { id }, select: { id: true } }))) return id;
  if (!create) return null;
  const cart = await db.cart.create({ data: {} });
  jar.set(COOKIE, cart.id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return cart.id;
}

export interface CartLine {
  id: string;
  name: string;
  note: string | null;
  quantity: number;
  unitPriceKurus: number;
  isCustomMade: boolean;
  art: string;
  color: string;
  productId: string | null;
  productSlug: string | null;
  quoteId: string | null;
  quoteNumber: string | null;
}

export async function getCart() {
  const id = await getCartId(false);
  const items = id
    ? await db.cartItem.findMany({ where: { cartId: id }, include: { product: { include: { category: true } }, quote: true }, orderBy: { id: "asc" } })
    : [];
  const lines: CartLine[] = [];
  for (const i of items) {
    if (i.product) {
      if (!i.product.isActive || !isFlagOn(i.product.category.featureFlag)) continue;
      lines.push({ id: i.id, name: i.product.name, note: i.note, quantity: i.quantity, unitPriceKurus: i.product.priceKurus, isCustomMade: i.product.isCustomMade,
        art: i.product.art, color: i.product.color, productId: i.product.id, productSlug: i.product.slug, quoteId: null, quoteNumber: null });
    } else if (i.quote && i.quote.status === "ACCEPTED" && i.quote.offeredPriceKurus) {
      lines.push({ id: i.id, name: quoteTitle(i.quote.kind, i.quote.number), note: null, quantity: 1, unitPriceKurus: i.quote.offeredPriceKurus, isCustomMade: true,
        art: i.quote.kind === "FIGURE_FROM_PHOTO" ? "pot" : "latch", color: "#f0a43a", productId: null, productSlug: null, quoteId: i.quote.id, quoteNumber: i.quote.number });
    }
  }
  return { id, lines, totals: totals(lines) };
}

export function quoteTitle(kind: string, number: string) {
  const t = { PART_FROM_PHOTO: "Kişiye özel parça", FIGURE_FROM_PHOTO: "Fotoğraftan figür", MODEL_UPLOAD: "Modelden baskı" }[kind] ?? "Özel üretim";
  return `${t} (${number})`;
}

export function totals(lines: CartLine[]) {
  const subtotal = lines.reduce((a, l) => a + l.unitPriceKurus * l.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= env.FREE_SHIPPING_FROM_KURUS ? 0 : env.SHIPPING_FLAT_KURUS;
  return { subtotal, shipping, total: subtotal + shipping, belowMinimum: subtotal > 0 && subtotal < env.MIN_ORDER_KURUS, minimum: env.MIN_ORDER_KURUS, freeFrom: env.FREE_SHIPPING_FROM_KURUS };
}

export async function cartCount(): Promise<number> {
  const id = await getCartId(false);
  if (!id) return 0;
  const r = await db.cartItem.aggregate({ where: { cartId: id }, _sum: { quantity: true } });
  return r._sum.quantity ?? 0;
}

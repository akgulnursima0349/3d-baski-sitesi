import "server-only";
import { z } from "zod";

const bool = z.enum(["true", "false"]).default("false").transform((v) => v === "true");
const int = z.coerce.number().int().nonnegative();

const schema = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_BRAND: z.string().min(1),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z.string().regex(/^\d{10,15}$/),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD_HASH: z.string().default(""),
  APP_SECRET: z.string().min(32, "APP_SECRET en az 32 karakter olmalı"),
  UPLOAD_DIR: z.string().min(1),
  PAYMENT_PROVIDER: z.enum(["deneme"]),
  MIN_ORDER_KURUS: int,
  SHIPPING_FLAT_KURUS: int,
  FREE_SHIPPING_FROM_KURUS: int,
  FEATURE_HUNTING_ACCESSORIES: bool,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const list = parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Ortam değişkenleri eksik ya da hatalı:\n${list}`);
}

export const env = parsed.data;

export const flags = {
  huntingAccessories: env.FEATURE_HUNTING_ACCESSORIES,
} as const;
export type FlagName = keyof typeof flags;
export const isFlagOn = (name: string | null | undefined) => !name || (name in flags && flags[name as FlagName]);

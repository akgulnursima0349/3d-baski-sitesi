import "server-only";
import { z } from "zod";

const bool = z.enum(["true", "false"]).default("false").transform((v) => v === "true");
const int = z.coerce.number().int().nonnegative();

const schema = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_BRAND: z.string().min(1),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD_HASH: z.string().default(""),
  APP_SECRET: z.string().min(32, "APP_SECRET en az 32 karakter olmalı"),
  SMTP_URL: z.string().default(""),
  MAIL_FROM: z.string().default("Minik Atölye <merhaba@example.com>"),
  PAYMENT_PROVIDER: z.enum(["deneme"]),
  /** off: abonelik kapalı · pilot: yalnız davet koduyla · public: herkese açık */
  EDUCATION_SUBSCRIPTION: z.enum(["off", "pilot", "public"]).default("pilot"),
  EDUCATION_YEARLY_PLAN: bool,
  BOX_SHIP_DAY: z.coerce.number().int().min(1).max(28).default(5),
  MIN_PRODUCTION_DAYS: int.default(7),
  /** Yalnızca yerel geliştirme: uygunluk belgesi olmayan kutuları da satılabilir saymak için */
  ALLOW_DEMO_CONFORMITY: bool,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const list = parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Ortam değişkenleri eksik ya da hatalı:\n${list}`);
}
if (parsed.data.ALLOW_DEMO_CONFORMITY && process.env.NODE_ENV === "production" && process.env.DEPLOY_ENV === "production") {
  throw new Error("ALLOW_DEMO_CONFORMITY canlı ortamda açılamaz");
}

export const env = parsed.data;

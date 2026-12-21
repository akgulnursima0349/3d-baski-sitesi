"use server";
import { z } from "zod";
import { db } from "@/lib/db";

export type WaitState = { ok?: boolean; error?: string };

const schema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta yaz").max(200),
  ageGroupSlug: z.string().min(1).max(20),
  city: z.string().trim().max(60).optional(),
  notifyOptIn: z.enum(["on"]).optional(),
});

export async function joinWaitlist(_: WaitState, form: FormData): Promise<WaitState> {
  const p = schema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0]?.message };
  if (!(await db.ageGroup.findUnique({ where: { slug: p.data.ageGroupSlug } }))) return { error: "Yaş grubu bulunamadı" };
  await db.waitlistEntry.create({ data: { email: p.data.email.toLowerCase(), ageGroupSlug: p.data.ageGroupSlug, city: p.data.city || null, notifyOptIn: !!p.data.notifyOptIn } });
  return { ok: true };
}

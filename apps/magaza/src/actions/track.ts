"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export type TrackState = { error?: string };

export async function trackOrder(_: TrackState, form: FormData): Promise<TrackState> {
  const number = String(form.get("number") ?? "").trim().toUpperCase();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const o = number && email ? await db.order.findUnique({ where: { number } }) : null;
  if (!o || o.email !== email) return { error: "Bu numara ve e-postayla bir sipariş bulamadık." };
  redirect(`/siparis/${o.number}?t=${o.accessToken}`);
}

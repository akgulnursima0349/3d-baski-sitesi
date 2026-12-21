"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requestCode, verifyCode, signOutParent } from "@/lib/parent";

export type LoginState = { step: "email" | "code"; email?: string; error?: string; next?: string };

const safeNext = (n: unknown) => (typeof n === "string" && /^\/[a-z0-9/_-]*$/i.test(n) && !n.startsWith("//") ? n : "/hesabim");

export async function loginStep(state: LoginState, form: FormData): Promise<LoginState> {
  const next = safeNext(form.get("next"));
  if (state.step === "email") {
    const email = z.string().trim().email().max(200).safeParse(form.get("email"));
    if (!email.success) return { step: "email", error: "Geçerli bir e-posta yaz.", next };
    const r = await requestCode(email.data);
    if (!r.ok) return { step: "email", error: r.error, next };
    return { step: "code", email: email.data.toLowerCase(), next };
  }
  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code) || !state.email) return { ...state, error: "6 haneli kodu yaz." };
  if (!(await verifyCode(state.email, code))) return { ...state, error: "Kod hatalı ya da süresi dolmuş." };
  redirect(next);
}

export async function logoutParent() {
  await signOutParent();
  redirect("/");
}

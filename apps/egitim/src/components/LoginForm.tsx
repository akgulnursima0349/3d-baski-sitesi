"use client";
import { useActionState } from "react";
import { loginStep, type LoginState } from "@/actions/login";

export function LoginForm({ next }: { next: string }) {
  const [s, a, pending] = useActionState<LoginState, FormData>(loginStep, { step: "email" });
  return (
    <form action={a} className="card" style={{ maxWidth: 460 }}>
      <input type="hidden" name="next" value={next} />
      {s.step === "email" ? (
        <div className="field"><label htmlFor="email">E-posta</label><input id="email" name="email" type="email" autoComplete="email" required /><div className="hint">E-postana 6 haneli giriş kodu göndereceğiz.</div></div>
      ) : (
        <div className="field"><label htmlFor="code">{s.email} adresine gelen kod</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></div>
      )}
      {s.error && <p className="err" role="alert">{s.error}</p>}
      <button disabled={pending}>{s.step === "email" ? "Kod gönder" : "Giriş yap"}</button>
    </form>
  );
}

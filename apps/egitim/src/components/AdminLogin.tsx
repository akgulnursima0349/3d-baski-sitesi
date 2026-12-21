"use client";
import { useActionState } from "react";
import { login, type LoginState } from "@/actions/admin";

export function AdminLogin() {
  const [s, a, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={a} className="card" style={{ maxWidth: 420 }}>
      <div className="field"><label htmlFor="email">E-posta</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <div className="field"><label htmlFor="password">Parola</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      {s.error && <p className="err" role="alert">{s.error}</p>}
      <button disabled={pending}>Giriş yap</button>
    </form>
  );
}

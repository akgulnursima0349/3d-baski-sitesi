"use client";
import { useActionState } from "react";
import { trackOrder, type TrackState } from "@/actions/track";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  return (
    <form action={action} className="card" style={{ maxWidth: 520 }}>
      <div className="field"><label htmlFor="number">Sipariş numarası</label><input id="number" name="number" placeholder="3D-2612-0001" required /></div>
      <div className="field"><label htmlFor="email">Siparişteki e-posta</label><input id="email" name="email" type="email" required /></div>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button disabled={pending}>Siparişi bul</button>
    </form>
  );
}

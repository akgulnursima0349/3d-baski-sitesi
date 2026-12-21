"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { addToCart, type AddState } from "@/actions/cart";

export function AddToCart({ productId, disabledReason, notePlaceholder }: { productId: string; disabledReason?: string; notePlaceholder: string }) {
  const [state, action, pending] = useActionState<AddState, FormData>(addToCart, {});
  const [qty, setQty] = useState(1);
  return (
    <form action={action}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={qty} />
      <div className="field" style={{ marginTop: 18 }}>
        <label htmlFor="note">Sipariş notu <span className="hint">(isteğe bağlı)</span></label>
        <input id="note" name="note" maxLength={300} placeholder={notePlaceholder} />
      </div>
      <div className="btn-row">
        <div className="qty">
          <button type="button" aria-label="Azalt" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <span aria-live="polite">{qty}</span>
          <button type="button" aria-label="Artır" onClick={() => setQty((q) => Math.min(50, q + 1))}>+</button>
        </div>
        <button type="submit" disabled={!!disabledReason || pending}>{disabledReason ?? (pending ? "Ekleniyor…" : "Sepete ekle")}</button>
      </div>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      {state.ok && <p className="note green" role="status">Sepete eklendi. <Link href="/sepet">Sepete git →</Link></p>}
    </form>
  );
}

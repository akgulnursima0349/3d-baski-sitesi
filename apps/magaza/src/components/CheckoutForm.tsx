"use client";
import { useActionState, useState } from "react";
import { placeOrder, type CheckoutState } from "@/actions/order";

function F({ id, label, state, type = "text", auto, mode, def }: { id: string; label: string; state: CheckoutState; type?: string; auto?: string; mode?: "tel" | "numeric"; def?: string }) {
  const err = state.errors?.[id];
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {type === "textarea"
        ? <textarea id={id} name={id} defaultValue={state.values?.[id] ?? def} aria-invalid={!!err} aria-describedby={err ? `${id}-e` : undefined} autoComplete={auto} />
        : <input id={id} name={id} type={type} defaultValue={state.values?.[id] ?? def} aria-invalid={!!err} aria-describedby={err ? `${id}-e` : undefined} autoComplete={auto} inputMode={mode} />}
      {err && <div className="err" id={`${id}-e`}>{err}</div>}
    </div>
  );
}

export function CheckoutForm({ preInfoHtml, distanceHtml }: { preInfoHtml: string; distanceHtml: string }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const [inv, setInv] = useState(state.values?.invoiceType ?? "bireysel");
  return (
    <form action={action} noValidate>
      <h3>İletişim</h3>
      <div className="row2"><F id="fullName" label="Ad soyad" state={state} auto="name" /><F id="phone" label="Telefon" state={state} auto="tel" mode="tel" /></div>
      <F id="email" label="E-posta" type="email" state={state} auto="email" />
      <h3 style={{ marginTop: 10 }}>Teslimat adresi</h3>
      <div className="row2"><F id="city" label="İl" state={state} def="Sivas" auto="address-level1" /><F id="district" label="İlçe" state={state} auto="address-level2" /></div>
      <F id="address" label="Açık adres" type="textarea" state={state} auto="street-address" />
      <div className="field">
        <label htmlFor="invoiceType">Fatura</label>
        <select id="invoiceType" name="invoiceType" value={inv} onChange={(e) => setInv(e.target.value)}>
          <option value="bireysel">Bireysel</option><option value="kurumsal">Kurumsal</option>
        </select>
      </div>
      {inv === "kurumsal" && <><F id="companyName" label="Unvan" state={state} /><div className="row2"><F id="taxOffice" label="Vergi dairesi" state={state} /><F id="taxNumber" label="Vergi numarası" state={state} mode="numeric" /></div></>}
      <h3 style={{ marginTop: 10 }}>Sözleşmeler</h3>
      <div className="legalbox" dangerouslySetInnerHTML={{ __html: preInfoHtml }} />
      <label className="check"><input type="checkbox" name="preInfo" /> Ön bilgilendirme formunu okudum.</label>
      {state.errors?.preInfo && <div className="err">{state.errors.preInfo}</div>}
      <div className="legalbox" style={{ marginTop: 10 }} dangerouslySetInnerHTML={{ __html: distanceHtml }} />
      <label className="check"><input type="checkbox" name="distanceSales" /> Mesafeli satış sözleşmesini onaylıyorum.</label>
      {state.errors?.distanceSales && <div className="err">{state.errors.distanceSales}</div>}
      <h3 style={{ marginTop: 22 }}>Ödeme</h3>
      <p className="hint">Siparişi onayladığında güvenli ödeme sayfasına yönlendirileceksin. Kart bilgilerin bu siteye gelmez.</p>
      {state.message && <div className="err" role="alert">{state.message}</div>}
      <button type="submit" disabled={pending} style={{ width: "100%", marginTop: 6 }}>{pending ? "Yönlendiriliyor…" : "Siparişi onayla ve öde"}</button>
    </form>
  );
}

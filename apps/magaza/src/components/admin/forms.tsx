"use client";
import { useActionState } from "react";
import { login, sendOffer, saveProduct, type AdminState, type LoginState } from "@/actions/admin";

export function LoginForm() {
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

export function OfferForm({ number, suggested }: { number: string; suggested: string }) {
  const [s, a, pending] = useActionState<AdminState, FormData>(sendOffer, {});
  return (
    <form action={a}>
      <input type="hidden" name="number" value={number} />
      <div className="row2">
        <div className="field"><label htmlFor="price">Fiyat (TL, KDV dahil)</label><input id="price" name="price" defaultValue={suggested} inputMode="decimal" required /></div>
        <div className="field"><label htmlFor="leadDays">Teslim (iş günü)</label><input id="leadDays" name="leadDays" type="number" min={1} max={60} defaultValue={5} /></div>
      </div>
      <div className="row2">
        <div className="field"><label htmlFor="validDays">Geçerlilik (gün)</label><input id="validDays" name="validDays" type="number" min={1} max={30} defaultValue={7} /></div>
        <div className="field"><label htmlFor="note">Müşteriye not</label><input id="note" name="note" maxLength={500} placeholder="Örnek: PETG ile basılacak, renk siyah." /></div>
      </div>
      <label className="check"><input type="checkbox" name="proof" defaultChecked /> Prova baskısı gerekli</label>
      {s.error && <p className="err" role="alert">{s.error}</p>}
      {s.ok && <p className="note green" role="status">{s.ok}</p>}
      <button style={{ marginTop: 12 }} disabled={pending}>Teklifi kaydet</button>
    </form>
  );
}

export interface ProductFormValue {
  id?: string; name: string; slug: string; categoryId: string; description: string; price: string; material: string; sizeText: string; leadTimeDays: number;
  licenseNote: string; art: string; color: string; isActive: boolean; isFeatured: boolean; isCustomMade: boolean; isLoadBearing: boolean; fireTested: boolean; allowedAccessoryType: string;
}

export function ProductForm({ v, categories, accessoryTypes, arts }: { v: ProductFormValue; categories: { id: string; name: string }[]; accessoryTypes: readonly string[]; arts: string[] }) {
  const [s, a, pending] = useActionState<AdminState, FormData>(saveProduct, {});
  const p = v.id ?? "new";
  return (
    <form action={a} className="card" style={{ marginBottom: 14 }}>
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <div className="row2">
        <div className="field"><label htmlFor={`n-${p}`}>Ad</label><input id={`n-${p}`} name="name" defaultValue={v.name} required /></div>
        <div className="field"><label htmlFor={`s-${p}`}>Kısa ad (adres)</label><input id={`s-${p}`} name="slug" defaultValue={v.slug} required /></div>
      </div>
      <div className="row2">
        <div className="field"><label htmlFor={`c-${p}`}>Kategori</label><select id={`c-${p}`} name="categoryId" defaultValue={v.categoryId}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="field"><label htmlFor={`a-${p}`}>Av-atış izinli türü</label><select id={`a-${p}`} name="allowedAccessoryType" defaultValue={v.allowedAccessoryType}><option value="">(bu kategori değilse boş)</option>{accessoryTypes.map((t) => <option key={t}>{t}</option>)}</select></div>
      </div>
      <div className="field"><label htmlFor={`d-${p}`}>Açıklama</label><textarea id={`d-${p}`} name="description" defaultValue={v.description} required /></div>
      <div className="row2">
        <div className="field"><label htmlFor={`pr-${p}`}>Fiyat (TL)</label><input id={`pr-${p}`} name="price" defaultValue={v.price} inputMode="decimal" required /></div>
        <div className="field"><label htmlFor={`m-${p}`}>Malzeme</label><select id={`m-${p}`} name="material" defaultValue={v.material}>{["PLA", "PETG", "ASA", "TPU", "PA_CF"].map((m) => <option key={m}>{m}</option>)}</select></div>
      </div>
      <div className="row2">
        <div className="field"><label htmlFor={`sz-${p}`}>Ölçü</label><input id={`sz-${p}`} name="sizeText" defaultValue={v.sizeText} required /></div>
        <div className="field"><label htmlFor={`lt-${p}`}>Kargoya verme (iş günü)</label><input id={`lt-${p}`} name="leadTimeDays" type="number" min={1} max={30} defaultValue={v.leadTimeDays} /></div>
      </div>
      <div className="field"><label htmlFor={`l-${p}`}>Model kaynağı ve lisans notu</label><input id={`l-${p}`} name="licenseNote" defaultValue={v.licenseNote} required /></div>
      <div className="row2">
        <div className="field"><label htmlFor={`ar-${p}`}>Çizim</label><select id={`ar-${p}`} name="art" defaultValue={v.art}>{arts.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className="field"><label htmlFor={`co-${p}`}>Renk</label><input id={`co-${p}`} name="color" type="color" defaultValue={v.color} /></div>
      </div>
      <div className="btn-row">
        <label className="check"><input type="checkbox" name="isActive" defaultChecked={v.isActive} /> Satışta</label>
        <label className="check"><input type="checkbox" name="isFeatured" defaultChecked={v.isFeatured} /> Öne çıkan</label>
        <label className="check"><input type="checkbox" name="isCustomMade" defaultChecked={v.isCustomMade} /> Kişiye özel</label>
        <label className="check"><input type="checkbox" name="isLoadBearing" defaultChecked={v.isLoadBearing} /> Yük taşıyan</label>
        <label className="check"><input type="checkbox" name="fireTested" defaultChecked={v.fireTested} /> Atış testi yapıldı</label>
      </div>
      {s.error && <p className="err" role="alert">{s.error}</p>}
      {s.ok && <p className="note green" role="status">{s.ok}</p>}
      <button style={{ marginTop: 12 }} disabled={pending}>{v.id ? "Kaydet" : "Ürünü ekle"}</button>
    </form>
  );
}

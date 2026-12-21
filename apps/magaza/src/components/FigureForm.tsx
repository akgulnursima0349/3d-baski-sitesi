"use client";
import { useActionState, useState, startTransition } from "react";
import { submitFigure, type QuoteState } from "@/actions/quote";
import { PhotoPicker } from "./PhotoPicker";
import { ContactFields } from "./ContactFields";
import { formatTL } from "@baski/core/money";

export function FigureForm({ sizes }: { sizes: { label: string; priceKurus: number }[] }) {
  const [state, action, pending] = useActionState<QuoteState, FormData>(submitFigure, {});
  const [photos, setPhotos] = useState<File[]>([]);
  const [subject, setSubject] = useState("Evcil hayvan");
  const [err, setErr] = useState("");
  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault();
      if (!photos.length) { setErr("En az bir fotoğraf ekle."); return; }
      setErr("");
      const fd = new FormData(e.currentTarget);
      photos.forEach((p) => fd.append("photos", p));
      startTransition(() => action(fd));
    }}>
      <fieldset style={{ border: 0, padding: 0, margin: "18px 0" }}>
        <legend style={{ fontWeight: 600, marginBottom: 8 }}>Boy</legend>
        <div className="grid g3">{sizes.map((s, i) => (
          <label key={s.label} className="card check" style={{ alignItems: "center" }}><input type="radio" name="size" value={s.label} defaultChecked={i === 1} /> <span><strong>{s.label}</strong><br /><span className="hint">{formatTL(s.priceKurus)}</span></span></label>
        ))}</div>
      </fieldset>
      <div className="field"><label htmlFor="subject">Ne bastıralım?</label>
        <select id="subject" name="subject" value={subject} onChange={(e) => setSubject(e.target.value)}><option>Evcil hayvan</option><option>Nesne</option><option>Bina / yapı</option><option>Kişi</option></select></div>
      {subject === "Kişi" && <div className="note"><label className="check"><input type="checkbox" name="consent" /> Fotoğraftaki kişinin bu kullanım için izni var; 18 yaşından küçükse velisiyim.</label></div>}
      <PhotoPicker files={photos} onChange={setPhotos} max={5} hint="1 ila 5 net fotoğraf. Farklı açılardan çekilmiş olması iyi olur." />
      <div className="field" style={{ marginTop: 16 }}><label htmlFor="note">Notun</label><textarea id="note" name="note" maxLength={1000} placeholder="Renk, poz, altlıkta yazı…" /></div>
      <ContactFields />
      <div className="note blue">Sonuç fotoğrafla birebir aynı olmaz; baskıdan önce önizlemeyi onayına sunarız. Ünlü kişilerin, çizgi film karakterlerinin ve marka logolarının figürünü yapmıyoruz.</div>
      {(err || state.error) && <p className="err" role="alert">{err || state.error}</p>}
      <button disabled={pending}>{pending ? "Gönderiliyor…" : "Önizleme iste"}</button>
    </form>
  );
}

"use client";
import { useActionState, useRef, useState, startTransition } from "react";
import { submitPart, type QuoteState } from "@/actions/quote";
import { PhotoPicker } from "./PhotoPicker";
import { ContactFields } from "./ContactFields";

const STEPS = ["Parça", "Fotoğraflar", "Ölçüler", "Malzeme", "İletişim"];

export function PartForm() {
  const [state, action, pending] = useActionState<QuoteState, FormData>(submitPart, {});
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<File[]>([]);
  const [usage, setUsage] = useState("Ev");
  const [err, setErr] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const val = (n: string) => (form.current?.elements.namedItem(n) as HTMLInputElement | null);

  const check = (): string => {
    if (step === 0) {
      if ((val("description")?.value.trim().length ?? 0) < 5) return "Parçanın ne işe yaradığını kısaca yaz.";
      if (usage === "Araç içi" && !val("safetyOk")?.checked) return "Araç içi parçalarda güvenlik kutusunu işaretlemen gerekiyor.";
    }
    if (step === 1 && photos.length < 3) return `En az 3 fotoğraf ekle (şu an ${photos.length}).`;
    if (step === 2 && !val("cannotMeasure")?.checked && !["l", "w", "h", "d"].some((k) => val(k)?.value.trim())) return "En az bir ölçü yaz ya da ölçemediğini işaretle.";
    return "";
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const m = check();
    setErr(m);
    if (m) return;
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    const fd = new FormData(e.currentTarget);
    const dims = [["Uzunluk", "l"], ["Genişlik", "w"], ["Yükseklik", "h"], ["Delik/diğer", "d"]].map(([n, k]) => (fd.get(k!) ? `${n} ${fd.get(k!)} mm` : "")).filter(Boolean).join(", ");
    fd.set("dimensions", dims);
    ["l", "w", "h", "d"].forEach((k) => fd.delete(k));
    photos.forEach((p) => fd.append("photos", p));
    startTransition(() => action(fd));
  };

  const show = (i: number) => ({ hidden: step !== i });
  return (
    <>
      <div className="stepper">{STEPS.map((s, i) => <span key={s} className={i < step ? "done" : i === step ? "on" : ""}>{i + 1}. {s}</span>)}</div>
      <form ref={form} onSubmit={submit} noValidate>
        <div {...show(0)}>
          <div className="field"><label htmlFor="description">Bu parça ne işe yarıyor?</label><textarea id="description" name="description" maxLength={2000} placeholder="Örnek: Bulaşık makinesinin alt sepet tekerleği, kırıldı." /></div>
          <div className="row2">
            <div className="field"><label htmlFor="usageLocation">Nerede kullanılıyor?</label>
              <select id="usageLocation" name="usageLocation" value={usage} onChange={(e) => setUsage(e.target.value)}><option>Ev</option><option>Araç içi</option><option>Atölye / iş yeri</option><option>Diğer</option></select></div>
            <div className="field"><label htmlFor="quantity">Adet</label><input id="quantity" name="quantity" type="number" min={1} max={100} defaultValue={1} /></div>
          </div>
          {usage === "Araç içi" && <div className="note">Güvenlik nedeniyle fren, direksiyon, emniyet kemeri, hava yastığı çevresi ve motor bölmesi parçalarını basmıyoruz.
            <label className="check" style={{ marginTop: 8 }}><input type="checkbox" name="safetyOk" /> Parçam bunlardan biri değil.</label></div>}
        </div>
        <div {...show(1)}><PhotoPicker files={photos} onChange={setPhotos} max={8} hint="En az 3 fotoğraf: önden, yandan, üstten. Yanına cetvel ya da kumpas koy. En fazla 8 fotoğraf, her biri 15 MB'a kadar." /></div>
        <div {...show(2)}>
          <p className="hint">Ölçüleri milimetre olarak yaz. Ölçemiyorsan aşağıdaki kutuyu işaretle.</p>
          <div className="row2"><div className="field"><label htmlFor="l">Uzunluk (mm)</label><input id="l" name="l" inputMode="decimal" /></div><div className="field"><label htmlFor="w">Genişlik (mm)</label><input id="w" name="w" inputMode="decimal" /></div></div>
          <div className="row2"><div className="field"><label htmlFor="h">Yükseklik (mm)</label><input id="h" name="h" inputMode="decimal" /></div><div className="field"><label htmlFor="d">Delik çapı / diğer (mm)</label><input id="d" name="d" inputMode="decimal" /></div></div>
          <label className="check"><input type="checkbox" name="cannotMeasure" /> Ölçemiyorum, parçayı kargoyla ya da elden gönderebilirim.</label>
        </div>
        <div {...show(3)}>
          <div className="field"><label htmlFor="heatExposure">Parça ısıya ya da güneşe maruz kalıyor mu?</label><select id="heatExposure" name="heatExposure"><option>Hayır</option><option>Evet, sıcak araç içi</option><option>Evet, sıcak yüzey / mutfak</option></select></div>
          <div className="field"><label htmlFor="material">Malzeme tercihi</label><select id="material" name="material"><option>Siz önerin</option><option>PLA</option><option>PETG</option><option>ASA</option><option>TPU (esnek)</option></select></div>
          <div className="note blue">Önerimiz: ev içinde PLA ya da PETG, sıcak araç içinde PETG ya da ASA.</div>
        </div>
        <div {...show(4)}><ContactFields /></div>
        {(err || state.error) && <p className="err" role="alert">{err || state.error}</p>}
        <div className="btn-row" style={{ marginTop: 16 }}>
          {step > 0 && <button type="button" className="sec" onClick={() => { setErr(""); setStep(step - 1); }}>Geri</button>}
          <button type="submit" style={{ marginLeft: "auto" }} disabled={pending}>{step === STEPS.length - 1 ? (pending ? "Gönderiliyor…" : "Teklif iste") : "Devam"}</button>
        </div>
      </form>
    </>
  );
}

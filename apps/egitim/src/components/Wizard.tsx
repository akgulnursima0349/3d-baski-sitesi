"use client";
import { useActionState, useMemo, useRef, useState } from "react";
import { startSubscription, type SubscribeState } from "@/actions/subscribe";
import { suggestAgeGroup } from "@/lib/schedule";
import { formatTL } from "@baski/core/money";

interface Group { slug: string; name: string; minMonths: number; maxMonths: number; sellable: boolean; first: string }
interface Tag { slug: string; name: string; description: string }
interface Plan { slug: string; name: string; priceKurus: number; interval: string }

const STEPS = ["Çocuk", "Tercihler", "Plan", "Adres", "Onay"];
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

export function Wizard({ groups, tags, plans, pilot, email, defaults, preInfoHtml, agreementHtml }: {
  groups: Group[]; tags: Tag[]; plans: Plan[]; pilot: boolean; email: string; defaults: { fullName: string; phone: string };
  preInfoHtml: string; agreementHtml: string;
}) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(startSubscription, {});
  const [step, setStep] = useState(0);
  const [err, setErr] = useState("");
  const [birth, setBirth] = useState("");
  const [group, setGroup] = useState(groups[0]?.slug ?? "");
  const [needs, setNeeds] = useState<string[]>([]);
  const [plan, setPlan] = useState(plans[0]?.slug ?? "");
  const form = useRef<HTMLFormElement>(null);
  const suggested = useMemo(() => (birth ? suggestAgeGroup(birth, groups, new Date()) : null), [birth, groups]);
  const g = groups.find((x) => x.slug === group);
  const p = plans.find((x) => x.slug === plan);
  const v = (n: string) => ((form.current?.elements.namedItem(n) as HTMLInputElement | null)?.value ?? "").trim();

  const next = () => {
    let m = "";
    if (step === 0) {
      if (v("nickname").length < 2) m = "Takma ad gerekli.";
      else if (!birth) m = "Doğum yılı ve ayını seç.";
      else if (g && !g.sellable) m = `${g.name} kutuları henüz satışa hazır değil. Ana sayfadan bekleme listesine katılabilirsin.`;
    }
    if (step === 3) {
      if (v("fullName").length < 3 || v("phone").length < 10 || v("city").length < 2 || v("address").length < 10) m = "Ad soyad, telefon, il/ilçe ve açık adres gerekli.";
      if (pilot && !v("inviteCode")) m = "Pilot döneminde davet kodu gerekli.";
    }
    setErr(m);
    if (!m) setStep(step + 1);
  };

  const show = (i: number) => ({ hidden: step !== i });
  return (
    <>
      <div className="stepper">{STEPS.map((s, i) => <span key={s} className={i < step ? "done" : i === step ? "on" : ""}>{i + 1}. {s}</span>)}</div>
      <form ref={form} action={action} noValidate>
        <div {...show(0)}>
          <div className="field"><label htmlFor="nickname">Çocuğunun takma adı</label><input id="nickname" name="nickname" maxLength={40} placeholder="Örnek: Minik Ayı" /><div className="hint">Gerçek adını ve soyadını istemiyoruz; kutudaki karta bu ad yazılır.</div></div>
          <div className="field"><label htmlFor="birthYearMonth">Doğum yılı ve ayı</label><input id="birthYearMonth" name="birthYearMonth" type="month" max={thisMonth()} value={birth} onChange={(e) => { setBirth(e.target.value); const s = suggestAgeGroup(e.target.value, groups, new Date()); if (s) setGroup(s); }} /></div>
          <div className="field"><label htmlFor="ageGroupSlug">Yaş grubu</label>
            <select id="ageGroupSlug" name="ageGroupSlug" value={group} onChange={(e) => setGroup(e.target.value)}>{groups.map((x) => <option key={x.slug} value={x.slug}>{x.name}{x.sellable ? "" : " (yakında)"}</option>)}</select>
            <div className="hint">{birth ? (suggested ? `Doğum tarihine göre önerimiz: ${groups.find((x) => x.slug === suggested)?.name}` : "Bu yaş için henüz kutumuz yok; en yakın grubu seçebilirsin.") : "Doğum yılı ve ayını girince yaş grubunu öneririz."}</div></div>
        </div>
        <div {...show(1)}>
          <p>İstersen çocuğunun daha rahat çalıştığı materyal türlerini seç. Hiçbirini seçmeden de devam edebilirsin.</p>
          <div className="note green">Tanı, rapor ya da sağlık bilgisi istemiyoruz; buraya yazmana gerek yok.</div>
          <div className="needs">{tags.map((t) => (
            <label key={t.slug} className="check"><input type="checkbox" name="needTags" value={t.slug} checked={needs.includes(t.slug)} onChange={(e) => setNeeds(e.target.checked ? [...needs, t.slug] : needs.filter((x) => x !== t.slug))} /> <span><strong>{t.name}</strong><br /><span className="hint">{t.description}</span></span></label>
          ))}</div>
        </div>
        <div {...show(2)}>
          <div className="grid g3">{plans.map((x) => (
            <label key={x.slug} className="card check" style={{ alignItems: "flex-start" }}><input type="radio" name="planSlug" value={x.slug} checked={plan === x.slug} onChange={() => setPlan(x.slug)} /> <span><strong>{x.name}</strong> · {formatTL(x.priceKurus)}<br /><span className="hint">{x.interval === "MONTHLY" ? "Her ay bir kutu, istediğin an iptal" : "12 kutu, peşin"}</span></span></label>
          ))}</div>
          <p className="hint" style={{ marginTop: 12 }}>Abonelik için kredi kartı gerekir. İlk kutu ödemeden sonraki ilk kargo gününde gönderilir.</p>
        </div>
        <div {...show(3)}>
          <p className="hint">Giriş yapılan e-posta: {email}</p>
          <div className="row2"><div className="field"><label htmlFor="fullName">Adın soyadın</label><input id="fullName" name="fullName" defaultValue={defaults.fullName} autoComplete="name" /></div><div className="field"><label htmlFor="phone">Telefon</label><input id="phone" name="phone" defaultValue={defaults.phone} inputMode="tel" autoComplete="tel" /></div></div>
          <div className="field"><label htmlFor="city">İl / ilçe</label><input id="city" name="city" defaultValue="Sivas / Merkez" /></div>
          <div className="field"><label htmlFor="address">Açık adres</label><textarea id="address" name="address" autoComplete="street-address" /></div>
          {pilot && <div className="field"><label htmlFor="inviteCode">Pilot davet kodu</label><input id="inviteCode" name="inviteCode" autoCapitalize="characters" /><div className="hint">Abonelik ilk olarak davetle küçük bir aile grubuna açılıyor.</div></div>}
        </div>
        <div {...show(4)}>
          <div className="card"><h3>Özet</h3><div className="kv">
            <span>Çocuk</span><span>{g?.name} · ilk kutu: {g?.first}</span>
            <span>Tercihler</span><span>{needs.length ? needs.map((n) => tags.find((t) => t.slug === n)?.name).join(", ") : "Standart kutu"}</span>
            <span>Plan</span><span>{p?.name}, {p ? formatTL(p.priceKurus) : ""} (kargo dahil)</span>
          </div></div>
          <div className="legalbox" style={{ marginTop: 14 }} dangerouslySetInnerHTML={{ __html: preInfoHtml }} />
          <label className="check"><input type="checkbox" name="preInfo" /> Ön bilgilendirme formunu okudum.</label>
          <div className="legalbox" style={{ marginTop: 10 }} dangerouslySetInnerHTML={{ __html: agreementHtml }} />
          <label className="check"><input type="checkbox" name="agreement" /> Abonelik sözleşmesini onaylıyorum. Aboneliğin her dönem kendiliğinden yenileneceğini ve istediğim an hesabımdan iptal edebileceğimi biliyorum.</label>
          <p className="hint" style={{ marginTop: 12 }}>Onayladığında güvenli ödeme sayfasına yönlendirileceksin.</p>
        </div>
        {(err || state.error) && <p className="err" role="alert">{err || state.error}</p>}
        <div className="btn-row" style={{ marginTop: 16 }}>
          {step > 0 && <button type="button" className="sec" onClick={() => { setErr(""); setStep(step - 1); }}>Geri</button>}
          {step < STEPS.length - 1
            ? <button type="button" style={{ marginLeft: "auto" }} onClick={next}>Devam</button>
            : <button type="submit" style={{ marginLeft: "auto" }} disabled={pending}>{pending ? "Yönlendiriliyor…" : "Aboneliği başlat"}</button>}
        </div>
      </form>
    </>
  );
}

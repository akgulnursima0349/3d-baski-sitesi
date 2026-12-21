import Link from "next/link";
import { ageGroupsWithBoxes, plans } from "@/lib/catalog";
import { FAQ_ITEMS, Price } from "@/components/ui";
import { WaitlistForm } from "@/components/WaitlistForm";
import { AdaptDemo } from "@/components/home/AdaptDemo";
import { ageArtSvg, boxArtSvg } from "@/components/home/illustrations";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [groups, ps] = await Promise.all([ageGroupsWithBoxes(), plans()]);
  return (
    <>
      <section className="hero"><div className="wrap">
        <div>
          <span className="eyebrow">3D baskı eğitim kutusu</span>
          <h1>Çocuğunun yaşına göre her ay yeni bir <em>öğrenme kutusu</em></h1>
          <p className="lead">Okul öncesi ve 1. sınıf için kazanımlara göre hazırlanan, Sivas'ta 3D yazıcıyla basılan eğitim materyalleri. Özel ihtiyaçlara göre daha büyük, dokulu ya da sade basılabilir.</p>
          <div className="acts"><Link className="btn" href="/basla">Hemen başla <span className="ar">→</span></Link><Link className="btn sec" href="#yaslar">Müfredata bak</Link></div>
          <div className="facts"><span><i style={{ background: "#f2b84b" }} />3 yaştan 1. sınıfa</span><span><i style={{ background: "#7fb59a" }} />Her ay 3 ila 5 parça</span><span><i style={{ background: "#9a8ae0" }} />Tek tıkla iptal</span></div>
        </div>
        <div className="scene" dangerouslySetInnerHTML={{ __html: boxArtSvg() }} />
      </div></section>

      <section id="nasil"><div className="wrap">
        <div className="sec-head"><div><span className="eyebrow">Nasıl çalışır</span><h2>Dört adımda ilk kutun yolda</h2></div><p>Kayıt birkaç dakika sürer. Tanı ya da rapor istemiyoruz; takma ad ve doğum ayı yeter.</p></div>
        <div className="stepsx">
          <Step n={1} bg="#fde4d3" fg="#b5531f" path="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm-7 16c0-3.9 3.1-6 7-6s7 2.1 7 6" title="Kayıt ol" text="E-postana gelen kodla giriş yap." />
          <Step n={2} bg="#e1f1eb" fg="#3f7d6c" path="M8 7h8M8 11h8M8 15h5M5 3h14v18H5z" title="Çocuğunu tanıt" text="Takma adı ve doğum yılı-ayı yeter. İstersen materyal tercihlerini seç." />
          <Step n={3} bg="#efeafd" fg="#6a58c9" path="M4 9h16v11H4zM4 9l8-5 8 5M9 14h6" title="Planını seç" text="Aylık abonelik; istediğin an tek tıkla iptal." />
          <Step n={4} bg="#fff1d1" fg="#a86d00" path="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" title="Her ay kutun gelsin" text="Kutuda 3 ila 5 basılı parça ve oyunu anlatan etkinlik kartı var." />
        </div>
      </div></section>

      <section className="alt" id="yaslar"><div className="wrap">
        <div className="sec-head"><div><span className="eyebrow">Yaş grupları</span><h2>Her yaşın kendi 12 aylık planı</h2></div><p>Çocuk hangi ayda katılırsa katılsın, kendi yaş grubunun 1. kutusundan başlar.</p></div>
        <div className="grid g4">
          {groups.map((g) => (
            <Link key={g.id} className="card age" href={`/yas/${g.slug}`}>
              <div className="top" style={{ background: `${g.color}24` }} dangerouslySetInnerHTML={{ __html: ageArtSvg(g.slug, g.color) }} />
              <div className="body">
                <span className="big" style={{ color: TEXT_ON_LIGHT[g.color] ?? g.color }}>{g.name}</span>
                <strong style={{ marginTop: 6 }}>1. ay: {g.boxes[0]?.theme}</strong>
                <span className="hint">{g.boxes.slice(1, 3).map((b) => b.theme).join(", ")} ve devamı</span>
                <span className="go">12 aylık plana bak →</span>
              </div>
            </Link>
          ))}
        </div>
      </div></section>

      <section id="uyarlama"><div className="wrap adapt"><AdaptDemo /></div></section>

      <section className="alt"><div className="wrap">
        <div className="sec-head"><div><span className="eyebrow">Planlar</span><h2>Sade fiyat, kargo dahil</h2></div><p>Fiyatlar ilk 10 aileyle yapılacak pilotta netleşecek.</p></div>
        <div className="grid g3" style={{ maxWidth: 860 }}>
          {ps.map((p) => {
            const monthly = p.interval === "MONTHLY";
            return (
              <div key={p.id} className={`card plan${monthly ? " main" : ""}`}>
                {monthly && <span className="ribbon">Pilotta açık</span>}
                <h3 style={{ margin: 0 }}>{p.name}</h3>
                <div><span className="p"><Price kurus={p.priceKurus} /></span> <span className="hint">{monthly ? "/ ay" : "/ yıl"}</span></div>
                <ul>{(monthly ? MONTHLY_FEATURES : YEARLY_FEATURES).map((f) => <li key={f}>{f}</li>)}</ul>
                <Link className="btn" href="/basla">Bu planla başla</Link>
              </div>
            );
          })}
        </div>
      </div></section>

      <section id="sss"><div className="wrap faqwrap">
        <div><span className="eyebrow">Merak edilenler</span><h2 style={{ marginTop: 10 }}>Sık sorulan sorular</h2><p className="hint">Başka sorun varsa e-postayla yazabilirsin.</p></div>
        <div>{FAQ_ITEMS.map(([q, a]) => <details key={q}><summary>{q}</summary><p style={{ marginTop: 10 }}>{a}</p></details>)}</div>
      </div></section>

      <section id="bekleme" style={{ paddingTop: 0 }}><div className="wrap">
        <div className="band wl">
          <div><h2>Bekleme listesine katıl</h2><p>Abonelik önce küçük bir aile grubuyla başlıyor. Yer açıldığında sana haber verelim.</p></div>
          <div className="card" style={{ position: "relative", zIndex: 1 }}><WaitlistForm groups={groups.map((g) => ({ slug: g.slug, name: g.name }))} /></div>
        </div>
      </div></section>
    </>
  );
}

const MONTHLY_FEATURES = ["Her ay yaşına uygun bir kutu", "3 ila 5 basılı parça ve etkinlik kartı", "Özel eğitim uyarlaması ek ücretsiz", "Kargo dahil, tek tıkla iptal"];
const YEARLY_FEATURES = ["12 kutu bir yıl boyunca planlı", "Peşin ödemede 2 kutu bedava", "Aynı uyarlama seçenekleri", "Kargo dahil"];
/** Açık zemin üstünde okunabilirlik için bazı yaş renklerinin koyu hali. */
const TEXT_ON_LIGHT: Record<string, string> = { "#e9a23b": "#9a6200" };

function Step({ n, bg, fg, path, title, text }: { n: number; bg: string; fg: string; path: string; title: string; text: string }) {
  return (
    <div className="card">
      <span className="n">0{n}</span>
      <div className="ill" style={{ background: bg }}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg></div>
      <h3>{title}</h3><p>{text}</p>
    </div>
  );
}

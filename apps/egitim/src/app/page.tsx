import Link from "next/link";
import { ageGroupsWithBoxes, needTags, plans } from "@/lib/catalog";
import { FAQ_ITEMS, Price } from "@/components/ui";
import { WaitlistForm } from "@/components/WaitlistForm";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [groups, tags, ps] = await Promise.all([ageGroupsWithBoxes(), needTags(), plans()]);
  return (
    <>
      <section className="hero"><div className="wrap">
        <div>
          <h1>Çocuğunun yaşına göre her ay yeni bir öğrenme kutusu</h1>
          <p className="lead">Okul öncesi ve 1. sınıf için müfredata göre hazırlanan, Sivas'ta 3D yazıcıyla basılan eğitim materyalleri. Özel ihtiyaçlara göre daha büyük, dokulu ve sade basılabilir.</p>
          <div className="acts"><Link className="btn" href="/basla">Hemen başla</Link><Link className="btn sec" href="#yaslar">Müfredata bak</Link></div>
        </div>
        <div className="art"><BoxArt /></div>
      </div></section>

      <section id="nasil"><div className="wrap">
        <h2>Nasıl çalışır</h2>
        <div className="grid g4 steps3" style={{ marginTop: 20 }}>
          <div className="card"><h3>Kayıt ol</h3><p>E-postana gelen kodla giriş yap.</p></div>
          <div className="card"><h3>Çocuğunu tanıt</h3><p>Takma adı ve doğum yılı-ayı yeter. İstersen materyal tercihlerini seç.</p></div>
          <div className="card"><h3>Planını seç</h3><p>Aylık abonelik, istediğin an tek tıkla iptal.</p></div>
          <div className="card"><h3>Her ay kutun gelsin</h3><p>Kutuda 3 ila 5 basılı parça ve nasıl oynanacağını anlatan etkinlik kartı var.</p></div>
        </div>
      </div></section>

      <section className="alt" id="yaslar"><div className="wrap">
        <h2>Yaş grupları</h2>
        <p className="hint">Çocuk hangi ayda katılırsa katılsın, kendi yaş grubunun 1. kutusundan başlar.</p>
        <div className="grid g4" style={{ marginTop: 20 }}>
          {groups.map((g) => (
            <Link key={g.id} className="card entry age" href={`/yas/${g.slug}`}>
              <span className="big" style={{ color: g.color }}>{g.name}</span>
              <strong>1. ay: {g.boxes[0]?.theme}</strong>
              <span className="hint">{g.boxes.slice(1, 3).map((b) => b.theme).join(", ")} ve devamı</span>
              <span className="go">12 aylık plana bak →</span>
            </Link>
          ))}
        </div>
      </div></section>

      <section><div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))", gap: 32, alignItems: "center" }}>
        <div>
          <h2>Özel eğitim katmanı</h2>
          <p>Tanı sormuyoruz. Sen çocuğunun hangi materyalle daha rahat çalıştığını seçiyorsun; aynı temayı daha büyük, daha az parçalı, kabartmalı ya da sade basıyoruz.</p>
          <div>{tags.map((t) => <span key={t.id} className="tag">{t.name}</span>)}</div>
          <p style={{ marginTop: 16 }}><Link href="/ozel-egitim">Ayrıntılar →</Link></p>
        </div>
        <div className="card"><h3>Örnek: 3 yaş, 1. ay, "Hayvanlar"</h3><div className="kv">
          <span>Standart kutu</span><span>Çiftlik hayvanı yapbozu, siluet eşleştirme tahtası</span>
          <span>"Büyük parça"</span><span>Daha az ve daha büyük parça, kalın kenarlı tahta</span>
          <span>"Dokunsal yüzey"</span><span>Her hayvanın siluetinde farklı doku</span>
          <span>Etiket</span><span>36 ay altı çocuklar için uygun değildir</span>
        </div></div>
      </div></section>

      <section className="alt"><div className="wrap">
        <h2>Planlar</h2>
        <div className="grid g3" style={{ marginTop: 20, maxWidth: 820 }}>
          {ps.map((p) => <div key={p.id} className="card plan"><h3>{p.name}</h3><div className="p"><Price kurus={p.priceKurus} /></div><div className="hint">{p.interval === "MONTHLY" ? "aylık, kargo dahil" : "yıllık, peşin"}</div><Link className="btn" href="/basla">Bu planla başla</Link></div>)}
        </div>
      </div></section>

      <section id="sss"><div className="wrap" style={{ maxWidth: 860 }}>
        <h2>Sık sorulan sorular</h2>
        {FAQ_ITEMS.map(([q, a]) => <details key={q}><summary>{q}</summary><p style={{ marginTop: 10 }}>{a}</p></details>)}
      </div></section>

      <section className="alt" id="bekleme"><div className="wrap" style={{ maxWidth: 720 }}>
        <h2>Bekleme listesine katıl</h2>
        <p>Abonelik önce küçük bir aile grubuyla başlıyor. Yer açıldığında sana haber verelim.</p>
        <WaitlistForm groups={groups.map((g) => ({ slug: g.slug, name: g.name }))} />
      </div></section>
    </>
  );
}

function BoxArt() {
  return (
    <svg viewBox="0 0 420 330" role="img" aria-label="İçinde 3D baskı eğitim parçaları olan açık bir kutu">
      <ellipse cx="210" cy="300" rx="170" ry="16" fill="#f3dcc6" />
      <path d="M70 150l140-40 140 40v130l-140 30-140-30z" fill="#e7b98f" />
      <path d="M70 150l140 30 140-30" fill="none" stroke="#c98d5c" strokeWidth="3" /><path d="M210 180v130" stroke="#c98d5c" strokeWidth="3" />
      <path d="M70 150l-34-46 140-36 34 42z" fill="#f2cba5" /><path d="M350 150l34-46-140-36-34 42z" fill="#f2cba5" />
      <g transform="translate(118 78)"><rect width="62" height="62" rx="10" fill="#d4574a" /><text x="31" y="44" fontSize="38" fontWeight="800" textAnchor="middle" fill="#fff">e</text></g>
      <g transform="translate(196 58)"><rect width="56" height="56" rx="10" fill="#4f9a87" /><text x="28" y="40" fontSize="32" fontWeight="800" textAnchor="middle" fill="#fff">3</text></g>
      <path d="M268 140l30-56 30 56z" fill="#7a6bd6" />
      <g transform="translate(150 118)"><ellipse cx="34" cy="26" rx="30" ry="20" fill="#e9a23b" /><circle cx="60" cy="14" r="12" fill="#e9a23b" /><rect x="12" y="38" width="8" height="16" rx="3" fill="#e9a23b" /><rect x="40" y="38" width="8" height="16" rx="3" fill="#e9a23b" /><circle cx="64" cy="11" r="2.5" fill="#2a2420" /></g>
    </svg>
  );
}

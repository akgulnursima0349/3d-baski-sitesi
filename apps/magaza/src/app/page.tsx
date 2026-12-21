import Link from "next/link";
import { db } from "@/lib/db";
import { isFlagOn } from "@/lib/env";
import { ProductCard } from "@/components/ui";
import { PrinterHero } from "@/components/hero/PrinterHero";
import { Photo } from "@/components/Photo";
import { FAQ } from "./sss/faq";

export const dynamic = "force-dynamic";

const MATERIALS: { name: string; color: string; use: string; strength: number; heat: number; sun: number }[] = [
  { name: "PLA", color: "#e8590c", use: "Ev içi, dekor ve hediye ürünleri.", strength: 2, heat: 1, sun: 1 },
  { name: "PETG", color: "#2f6fdb", use: "Mutfak ve banyo, darbe alan parçalar.", strength: 3, heat: 2, sun: 2 },
  { name: "ASA", color: "#5e636a", use: "Güneş alan araç içi ve dış mekân.", strength: 3, heat: 3, sun: 4 },
  { name: "TPU", color: "#1d9c86", use: "Esnek: lens kapağı, ped, conta.", strength: 2, heat: 2, sun: 3 },
  { name: "PA-CF", color: "#2b2f34", use: "Yük taşıyan ve sağlam parçalar.", strength: 4, heat: 4, sun: 3 },
];

export default async function Home() {
  const featured = (await db.product.findMany({ where: { isActive: true, isFeatured: true }, include: { category: true }, orderBy: { createdAt: "asc" } }))
    .filter((p) => isFlagOn(p.category.featureFlag));
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="eyebrow">Sivas'ta 3D baskı atölyesi</span>
            <h1>Kırılan parçanı <em>katman katman</em> yeniden üretiyoruz</h1>
            <p className="lead">Yedek parça, ev ve araç içi ürünler, kişiye özel isimlik ve figür. Parçanın fotoğrafını gönder, ölçüsünü biz çizelim; 24 saat içinde fiyatını iletelim.</p>
            <div className="acts">
              <Link className="btn" href="/parcani-yaptir">Parçanı yaptır <span className="ar">→</span></Link>
              <Link className="btn sec" href="/urunler">Hazır ürünlere bak</Link>
            </div>
            <div className="facts">
              <div><b>24 saat</b><span>içinde fiyat teklifi</span></div>
              <div><b>5 malzeme</b><span>PLA'dan karbon naylona</span></div>
              <div><b>2 nozul</b><span>iki renk, tek baskıda</span></div>
            </div>
          </div>
          <PrinterHero />
        </div>
      </section>

      <section className="tight">
        <div className="wrap">
          <div className="trust">
            <Trust path="M12 2c-3.9 0-7 3.1-7 7 0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" title="Sivas'ta üretim" text="Siparişin kendi atölyemizde basılır" />
            <Trust path="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" title="24 saatte teklif" text="Fotoğraftan parçaya fiyat" />
            <Trust path="M4 7l8-4 8 4-8 4-8-4zm0 5l8 4 8-4M4 17l8 4 8-4" title="Doğru malzeme" text="Güneşe, ısıya, yüke göre seçim" />
            <Trust path="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4M9 12l2 2 4-4" title="Ölçü tutmazsa yeniden" text="Hatalı baskıda ücretsiz yeniden basım" />
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">Nasıl sipariş verilir</span><h2>Üç yoldan sipariş verebilirsin</h2></div>
            <p>Hazır ürünü hemen al, ya da elindeki parçayı ve dosyayı bize getir.</p>
          </div>
          <div className="grid g3">
            <Entry href="/urunler" num="01" title="Hazır ürünler" text="Kulp, askı, klips, düzenleyici ve hediyelik ürünleri hemen sipariş et." path="M6 14h28v18H6zM10 8h20v6H10z" />
            <Entry href="/parcani-yaptir" num="02" title="Parçanı yaptır" text="Kırık parçanın 3 fotoğrafını ve ölçüsünü gönder; modeli biz çizer, fiyat veririz." path="M8 30l12-20 12 20zM20 18v6" />
            <Entry href="/model-yukle" num="03" title="Model yükle, fiyat al" text="STL dosyan varsa yükle, gram ve süreye göre tahmini fiyatı hemen gör." path="M20 6l14 8v12l-14 8-14-8V14zM20 22v12M6 14l14 8 14-8" />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="alt">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Atölyeden</span><h2>Öne çıkanlar</h2></div>
              <Link className="btn sec" href="/urunler">Tüm ürünler <span className="ar">→</span></Link>
            </div>
            <div className="grid g4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </div>
        </section>
      )}

      <section>
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">Malzemeler</span><h2>Her parçaya uygun filament</h2></div>
            <p>Mutfakta, güneş alan araç içinde ya da yük taşıyan yerde aynı plastik kullanılmaz. Malzemeyi parçanın işine göre seçiyoruz.</p>
          </div>
          <div className="mats">
            {MATERIALS.map((m) => (
              <div className="mat" key={m.name}>
                <div className="sw" style={{ background: m.color }} />
                <b>{m.name}</b>
                <p>{m.use}</p>
                <Meter label="Dayanım" value={m.strength} />
                <Meter label="Isı" value={m.heat} />
                <Meter label="Güneş" value={m.sun} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="alt">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">Parça yaptırma</span><h2>Fotoğraftan kapına üç adım</h2></div></div>
          <Photo src="/img/parca-yaptir.jpg" alt="Kırık plastik parça ile 3D yazıcıda basılmış yenisi yan yana" className="widepic" />
          <div className="flow">
            <div><h3>Fotoğraf ve ölçü gönder</h3><p>Parçanın önden, yandan ve üstten fotoğrafını yanına cetvel koyarak çek, ölçüleri yaz.</p></div>
            <div><h3>Teklifini al</h3><p>Modeli çizip gram ve baskı süresine göre fiyatı 24 saat içinde e-posta ya da WhatsApp ile iletiriz.</p></div>
            <div><h3>Onayla, kapına gelsin</h3><p>Teklifi sitede onaylayıp ödersin, basıp kargolarız. İlk siparişlerde ölçüyü prova baskıyla teyit ederiz.</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap faqwrap">
          <div><span className="eyebrow">Yardım</span><h2 style={{ marginTop: 10 }}>Sık sorulan sorular</h2><p className="hint">Cevabını bulamadığın soruyu WhatsApp'tan sorabilirsin.</p></div>
          <div><FAQ /></div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="band">
            <div><h2>Parçan kırıldı mı?</h2><p>Fotoğrafını çek, ölçüsünü yaz. Modelini çizip 24 saat içinde fiyatını gönderelim.</p></div>
            <div className="acts">
              <Link className="btn" href="/parcani-yaptir">Parçanı yaptır <span className="ar">→</span></Link>
              <Link className="btn sec" href="/model-yukle">STL yükle</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Entry({ href, num, title, text, path }: { href: string; num: string; title: string; text: string; path: string }) {
  return (
    <Link className="card entry" href={href}>
      <span className="num">{num}</span>
      <span className="ic"><svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><path d={path} fill="none" stroke="var(--primary)" strokeWidth="2.6" strokeLinejoin="round" /></svg></span>
      <h3>{title}</h3><p>{text}</p><span className="go">Başla</span>
    </Link>
  );
}

function Trust({ path, title, text }: { path: string; title: string; text: string }) {
  return (
    <div>
      <svg viewBox="-7 -7 38 38" fill="none" stroke="var(--primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="-7" y="-7" width="38" height="38" rx="12" fill="var(--primary-soft)" stroke="none" /><path d={path} />
      </svg>
      <span><b>{title}</b><span>{text}</span></span>
    </div>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="meter"><span>{label}</span><i>{[1, 2, 3, 4].map((k) => <span key={k} className={k <= value ? "on" : undefined} />)}</i></div>
  );
}

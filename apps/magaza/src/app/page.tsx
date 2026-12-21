import Link from "next/link";
import { db } from "@/lib/db";
import { isFlagOn } from "@/lib/env";
import { ProductCard } from "@/components/ui";
import { FAQ } from "./sss/faq";

export const dynamic = "force-dynamic";

export default async function Home() {
  const featured = (await db.product.findMany({ where: { isActive: true, isFeatured: true }, include: { category: true }, orderBy: { createdAt: "asc" } }))
    .filter((p) => isFlagOn(p.category.featureFlag));
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Kırılan parçanı Sivas'ta 3D yazıcıyla yeniden yapıyoruz</h1>
            <p className="lead">Yedek parça, ev ve araç içi ürünler, kişiye özel isimlik ve figür. Parçanın fotoğrafını gönder, ölçüsünü biz çizelim; 24 saat içinde fiyat verelim.</p>
            <div className="acts"><Link className="btn" href="/parcani-yaptir">Parçanı yaptır</Link><Link className="btn sec" href="/urunler">Hazır ürünlere bak</Link></div>
          </div>
          <div className="art"><HeroArt /></div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Üç yoldan sipariş verebilirsin</h2>
          <div className="grid g3" style={{ marginTop: 20 }}>
            <Entry href="/urunler" title="Hazır ürünler" text="Kulp, askı, klips, düzenleyici ve hediyelik ürünleri hemen sipariş et." path="M6 14h28v18H6zM10 8h20v6H10z" />
            <Entry href="/parcani-yaptir" title="Parçanı yaptır" text="Kırık parçanın 3 fotoğrafını ve ölçüsünü gönder; modeli biz çizer, fiyat veririz." path="M8 30l12-20 12 20zM20 18v6" />
            <Entry href="/model-yukle" title="Model yükle, fiyat al" text="STL dosyan varsa yükle, gram ve süreye göre tahmini fiyatı hemen gör." path="M20 6l14 8v12l-14 8-14-8V14zM20 22v12M6 14l14 8 14-8" />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="alt">
          <div className="wrap">
            <h2>Öne çıkanlar</h2>
            <div className="grid g4" style={{ marginTop: 20 }}>{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
            <p style={{ marginTop: 20 }}><Link href="/urunler">Tüm ürünler →</Link></p>
          </div>
        </section>
      )}

      <section>
        <div className="wrap">
          <h2>Parça yaptırma nasıl işliyor</h2>
          <div className="grid g3 steps3" style={{ marginTop: 20 }}>
            <div className="card"><h3>Fotoğraf ve ölçü gönder</h3><p>Parçanın önden, yandan ve üstten fotoğrafını yanına cetvel koyarak çek, ölçüleri yaz.</p></div>
            <div className="card"><h3>Teklifini al</h3><p>Modeli çizip gram ve baskı süresine göre fiyatı 24 saat içinde e-posta ya da WhatsApp ile iletiriz.</p></div>
            <div className="card"><h3>Onayla, kapına gelsin</h3><p>Teklifi sitede onaylayıp ödersin, basıp kargolarız. İlk siparişlerde ölçüyü prova baskıyla teyit ederiz.</p></div>
          </div>
        </div>
      </section>

      <section className="alt">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <h2>Sık sorulan sorular</h2>
          <FAQ />
        </div>
      </section>
    </>
  );
}

function Entry({ href, title, text, path }: { href: string; title: string; text: string; path: string }) {
  return (
    <Link className="card entry" href={href}>
      <span className="ic"><svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><path d={path} fill="none" stroke="#1f6feb" strokeWidth="2.6" strokeLinejoin="round" /></svg></span>
      <h3>{title}</h3><p>{text}</p><span className="go">Başla →</span>
    </Link>
  );
}

function HeroArt() {
  return (
    <svg viewBox="0 0 420 340" role="img" aria-label="Bir parçayı katman katman basan 3D yazıcı">
      <rect x="40" y="20" width="340" height="300" rx="22" fill="#fff" stroke="#d7dfea" strokeWidth="2" />
      <rect x="60" y="40" width="16" height="260" rx="6" fill="#c9d3e0" /><rect x="344" y="40" width="16" height="260" rx="6" fill="#c9d3e0" />
      <rect x="60" y="110" width="300" height="14" rx="6" fill="#9fb0c6" />
      <rect x="186" y="92" width="58" height="50" rx="8" fill="#1f6feb" /><rect x="206" y="142" width="18" height="16" fill="#1b1f24" /><path d="M211 158h8l-4 9z" fill="#f0a43a" /><circle cx="196" cy="104" r="4" fill="#12b886" />
      <rect x="96" y="262" width="228" height="12" rx="4" fill="#1b1f24" /><rect x="84" y="274" width="252" height="22" rx="6" fill="#c9d3e0" />
      <g fill="#3d7be0"><rect x="150" y="246" width="120" height="16" rx="3" /><rect x="160" y="230" width="100" height="16" rx="3" opacity=".9" /><rect x="170" y="214" width="80" height="16" rx="3" opacity=".8" /><rect x="185" y="198" width="50" height="16" rx="3" opacity=".7" /><rect x="200" y="182" width="20" height="16" rx="3" opacity=".55" /></g>
      <path d="M215 167v12" stroke="#f0a43a" strokeWidth="3" strokeDasharray="3 3" />
    </svg>
  );
}

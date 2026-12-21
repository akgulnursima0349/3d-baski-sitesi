import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { MenuToggle } from "@/components/MenuToggle";
import { cartCount } from "@/lib/cart";
import { env } from "@/lib/env";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: `${process.env.NEXT_PUBLIC_BRAND} – Sivas'ta 3D baskı`, template: `%s · ${process.env.NEXT_PUBLIC_BRAND}` },
  description: "Kırılan parçanı fotoğrafla gönder, Sivas'ta 3D yazıcıyla yeniden yapalım. Yedek parça, ev ve araç içi ürünler, kişiye özel figür.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const count = await cartCount();
  const wa = env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  return (
    <html lang="tr" className={inter.variable}>
      <body>
        {env.PAYMENT_PROVIDER === "deneme" && <div className="demo-bar demo">Deneme modu: ödemeler gerçek değildir, kartınızdan para çekilmez.</div>}
        <header className="top">
          <div className="wrap bar">
            <Link className="logo" href="/" aria-label="Ana sayfa">
              <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="9" fill="#1f6feb" /><path d="M11 28h18M14 24h12M17 20h6" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M20 9v7" stroke="#12b886" strokeWidth="3" strokeLinecap="round" /></svg>
              <span>{env.NEXT_PUBLIC_BRAND}</span>
            </Link>
            <MenuToggle />
            <nav className="main" id="mainNav" aria-label="Ana menü">
              <Link href="/urunler">Ürünler</Link>
              <Link href="/parcani-yaptir" className="cta">Parçanı yaptır</Link>
              <Link href="/model-yukle">Model yükle, fiyat al</Link>
              <Link href="/fotograftan-figur">Fotoğraftan figür</Link>
              <Link href="/siparis-takip">Sipariş takibi</Link>
              <Link href="/sepet" className="cartbtn">Sepet {count > 0 && <span className="badge">{count}</span>}</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer>
          <div className="wrap">
            <div className="cols">
              <div><h4>{env.NEXT_PUBLIC_BRAND}</h4><p>Sivas'ta 3D yazıcıyla yedek parça, ev ve araç içi ürünler, kişiye özel parça ve figür üretiyoruz.</p></div>
              <div><h4>Alışveriş</h4><ul><li><Link href="/urunler">Tüm ürünler</Link></li><li><Link href="/parcani-yaptir">Parçanı yaptır</Link></li><li><Link href="/model-yukle">Model yükle, fiyat al</Link></li><li><Link href="/fotograftan-figur">Fotoğraftan figür</Link></li></ul></div>
              <div><h4>Yardım</h4><ul><li><Link href="/sss">Sık sorulan sorular</Link></li><li><Link href="/yasal/iade-ve-cayma">İade ve cayma</Link></li><li><Link href="/yasal/kvkk-aydinlatma-metni">KVKK aydınlatma metni</Link></li><li><Link href="/yasal/cerez-politikasi">Çerez politikası</Link></li></ul></div>
              <div><h4>İletişim</h4><ul><li><a href={`https://wa.me/${wa}`}>WhatsApp: +{wa}</a></li><li>Sivas, Türkiye</li></ul></div>
            </div>
            <div className="legal">Satıcı bilgileri (unvan, adres, vergi dairesi ve numarası, ETBİS kaydı) şirket kurulduğunda eklenecek.</div>
          </div>
        </footer>
      </body>
    </html>
  );
}

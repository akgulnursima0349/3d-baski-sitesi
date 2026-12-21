import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { MenuToggle } from "@/components/MenuToggle";
import { cartCount } from "@/lib/cart";
import { env } from "@/lib/env";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: `${process.env.NEXT_PUBLIC_BRAND} – Sivas'ta 3D baskı`, template: `%s · ${process.env.NEXT_PUBLIC_BRAND}` },
  description: "Kırılan parçanı fotoğrafla gönder, Sivas'ta 3D yazıcıyla yeniden yapalım. Yedek parça, ev ve araç içi ürünler, kişiye özel figür.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const count = await cartCount();
  const wa = env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  return (
    <html lang="tr" className={`${inter.variable} ${display.variable}`}>
      <body>
        {env.PAYMENT_PROVIDER === "deneme" && <div className="demo-bar demo">Deneme modu: ödemeler gerçek değildir, kartınızdan para çekilmez.</div>}
        <header className="top">
          <div className="wrap bar">
            <Link className="logo" href="/" aria-label="Ana sayfa">
              <Logo />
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
              <div><div className="fl"><Logo size={30} /><span>{env.NEXT_PUBLIC_BRAND}</span></div><p className="hint" style={{ maxWidth: "26em" }}>Sivas'ta 3D yazıcıyla yedek parça, ev ve araç içi ürünler, kişiye özel parça ve figür üretiyoruz.</p></div>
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

function Logo({ size }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#16181b" />
      <path d="M10 30h20M12 25.5h16M14.5 21h11" stroke="#f3efe7" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M16.5 8h7l-1.2 5.5h-4.6z" fill="#e8590c" /><circle cx="20" cy="16.4" r="1.6" fill="#e8590c" />
    </svg>
  );
}

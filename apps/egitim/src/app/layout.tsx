import type { Metadata } from "next";
import Link from "next/link";
import { Nunito } from "next/font/google";
import "./globals.css";
import { MenuToggle } from "@/components/MenuToggle";
import { env } from "@/lib/env";

const nunito = Nunito({ subsets: ["latin", "latin-ext"], weight: ["400", "600", "700", "800", "900"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"),
  title: { default: `${process.env.NEXT_PUBLIC_BRAND} – yaşına göre aylık öğrenme kutusu`, template: `%s · ${process.env.NEXT_PUBLIC_BRAND}` },
  description: "Okul öncesi ve 1. sınıf için müfredata göre hazırlanan, Sivas'ta 3D yazıcıyla basılan aylık eğitim materyali kutusu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={nunito.variable}>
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
              <Link href="/#nasil">Nasıl çalışır</Link>
              <Link href="/#yaslar">Yaş grupları</Link>
              <Link href="/ozel-egitim">Özel eğitim</Link>
              <Link href="/abonelik">Abonelik</Link>
              <Link href="/hesabim">Hesabım</Link>
              <Link href="/basla" className="cta">Hemen başla</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer>
          <div className="wrap">
            <div className="cols">
              <div><div className="fl"><Logo size={30} /><span>{env.NEXT_PUBLIC_BRAND}</span></div><p className="hint" style={{ maxWidth: "26em" }}>Çocuğunun yaşına ve ihtiyacına göre hazırlanan eğitim materyallerini Sivas'ta 3D yazıcıyla basıp her ay kapına gönderiyoruz.</p></div>
              <div><h4>Keşfet</h4><ul><li><Link href="/#yaslar">Yaş grupları</Link></li><li><Link href="/ozel-egitim">Özel eğitim katmanı</Link></li><li><Link href="/abonelik">Planlar</Link></li><li><Link href="/#sss">Sık sorulan sorular</Link></li></ul></div>
              <div><h4>Yasal</h4><ul><li><Link href="/yasal/abonelik-sozlesmesi">Abonelik sözleşmesi</Link></li><li><Link href="/yasal/kvkk-aydinlatma-metni">KVKK aydınlatma metni</Link></li><li><Link href="/yasal/cerez-politikasi">Çerez politikası</Link></li></ul></div>
              <div><h4>İletişim</h4><ul><li>Sivas, Türkiye</li></ul></div>
            </div>
            <div className="legal">Satıcı bilgileri şirket kurulduğunda eklenecek. Kutular CE ve EN 71 uygunluk belgeleri alındıktan sonra satışa açılır.</div>
          </div>
        </footer>
      </body>
    </html>
  );
}

function Logo({ size }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="13" fill="#b5531f" />
      <rect x="9" y="19" width="12" height="12" rx="3.5" fill="#fff4e6" /><path d="M24 31l6-11 6 11z" fill="#f2b84b" />
      <circle cx="25" cy="13" r="5.5" fill="#7fb59a" /><circle cx="13" cy="13" r="2.2" fill="#fde4d3" />
    </svg>
  );
}

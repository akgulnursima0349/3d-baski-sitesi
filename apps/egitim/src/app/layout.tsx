import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { MenuToggle } from "@/components/MenuToggle";
import { env } from "@/lib/env";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"),
  title: { default: `${process.env.NEXT_PUBLIC_BRAND} – yaşına göre aylık öğrenme kutusu`, template: `%s · ${process.env.NEXT_PUBLIC_BRAND}` },
  description: "Okul öncesi ve 1. sınıf için müfredata göre hazırlanan, Sivas'ta 3D yazıcıyla basılan aylık eğitim materyali kutusu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={inter.variable}>
      <body>
        {env.PAYMENT_PROVIDER === "deneme" && <div className="demo-bar demo">Deneme modu: ödemeler gerçek değildir, kartınızdan para çekilmez.</div>}
        <header className="top">
          <div className="wrap bar">
            <Link className="logo" href="/" aria-label="Ana sayfa">
              <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="11" fill="#b5531f" /><circle cx="14" cy="16" r="5" fill="#ffd8b8" /><rect x="21" y="11" width="10" height="10" rx="2" fill="#fff" /><path d="M10 30l6-8 6 8z" fill="#4f9a87" /><rect x="24" y="24" width="7" height="7" rx="3.5" fill="#e9a23b" /></svg>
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
              <div><h4>{env.NEXT_PUBLIC_BRAND}</h4><p>Çocuğunun yaşına ve ihtiyacına göre hazırlanan eğitim materyallerini Sivas'ta 3D yazıcıyla basıp her ay kapına gönderiyoruz.</p></div>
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

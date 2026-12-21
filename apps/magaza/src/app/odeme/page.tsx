import { redirect } from "next/navigation";
import { getCart } from "@/lib/cart";
import { legalHtml } from "@/lib/legal";
import { formatTL } from "@baski/core/money";
import { CheckoutForm } from "@/components/CheckoutForm";
import { Crumbs, Price } from "@/components/ui";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ödeme", robots: { index: false } };

const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default async function Page() {
  const { lines, totals: t } = await getCart();
  if (!lines.length || t.belowMinimum) redirect("/sepet");
  const table = "| Ürün | Adet | Birim fiyat | Tutar |\n|---|---|---|---|\n" + lines.map((l) =>
    `| ${escHtml(l.name)}${l.isCustomMade ? " (kişiye özel üretim)" : ""} | ${l.quantity} | ${formatTL(l.unitPriceKurus)} | ${formatTL(l.unitPriceKurus * l.quantity)} |`).join("\n");
  const vars = {
    SATICI_UNVAN: "Şirket bilgileri eklenecek", SATICI_ADRES: "Sivas", TELEFON: `+${env.NEXT_PUBLIC_WHATSAPP_NUMBER}`, EPOSTA: "…", KEP: "…", VERGI_DAIRESI: "…", VKN: "…",
    ALICI_AD: "Siparişte girdiğin ad", TESLIMAT_ADRESI: "Siparişte girdiğin adres", ALICI_TELEFON: "…", ALICI_EPOSTA: "…",
    SEPET_TABLOSU: table, KARGO_UCRETI: t.shipping ? formatTL(t.shipping) : "Ücretsiz", TOPLAM: formatTL(t.total), ODEME_KURULUSU: "güvenli ödeme kuruluşu",
    TESLIM_SURESI_GUN: "5", KARGO_FIRMASI: "anlaşmalı kargo firması", IADE_KARGO_KURALI: "", SIPARIS_TARIHI: new Date().toLocaleDateString("tr-TR"), SIPARIS_NO: "ödeme sonrası verilecek",
    ALAN_ADI: env.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, ""), TOLERANS_MM: "0,3",
  };
  const [preInfoHtml, distanceHtml] = await Promise.all([legalHtml("on-bilgilendirme-formu", vars), legalHtml("mesafeli-satis-sozlesmesi", vars)]);
  return (
    <div className="wrap">
      <Crumbs items={[["Sepet", "/sepet"], ["Ödeme", null]]} />
      <h1>Siparişi tamamla</h1>
      <div className="two">
        <CheckoutForm preInfoHtml={preInfoHtml} distanceHtml={distanceHtml} />
        <div className="card sum">
          <h3>Sipariş özeti</h3>
          {lines.map((l) => <div key={l.id}><span>{l.name} × {l.quantity}</span><span><Price kurus={l.unitPriceKurus * l.quantity} /></span></div>)}
          <div><span>Kargo</span><span>{t.shipping ? <Price kurus={t.shipping} /> : "Ücretsiz"}</span></div>
          <div className="tot"><span>Toplam</span><span><Price kurus={t.total} /></span></div>
        </div>
      </div>
    </div>
  );
}

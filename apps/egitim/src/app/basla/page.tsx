import Link from "next/link";
import { requireParent } from "@/lib/parent";
import { ageGroupsWithBoxes, needTags, plans, sellable } from "@/lib/catalog";
import { legalHtml } from "@/lib/legal";
import { env } from "@/lib/env";
import { formatTL } from "@baski/core/money";
import { Wizard } from "@/components/Wizard";
import { Crumbs } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Aboneliğini başlat", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ odeme?: string }> }) {
  const parent = await requireParent("/basla");
  const { odeme } = await searchParams;
  if (env.EDUCATION_SUBSCRIPTION === "off") {
    return <div className="wrap" style={{ padding: "48px 20px" }}><h1>Abonelik henüz açılmadı</h1><p>İlk kutular hazırlanıyor. <Link href="/#bekleme">Bekleme listesine katıl</Link>, yer açıldığında haber verelim.</p></div>;
  }
  const [groups, tags, ps] = await Promise.all([ageGroupsWithBoxes(), needTags(), plans()]);
  const firstPlan = ps[0];
  const vars = {
    EGITIM_MARKASI: env.NEXT_PUBLIC_BRAND, SATICI_UNVAN: "Şirket bilgileri eklenecek", SATICI_ADRES: "Sivas", VKN: "…", ALICI_AD: parent.fullName ?? "…", ALICI_EPOSTA: parent.email,
    PLAN_ADI: firstPlan?.name ?? "", "AYLIK|YILLIK": "aylık", PLAN_UCRETI: firstPlan ? formatTL(firstPlan.priceKurus) : "", ABONELIK_KARGO: "dahil", KARGO_GUNU: String(env.BOX_SHIP_DAY),
    ILK_KUTU_GUN: "30", ODEME_KURULUSU: "güvenli ödeme kuruluşu", CAYMA_DETAY: "", YILLIK_IPTAL_IADE_KURALI: "gönderilmemiş kutu sayısı", ONAY_TARIHI: new Date().toLocaleDateString("tr-TR"),
    SEPET_TABLOSU: firstPlan ? `| Ürün | Tutar |\n|---|---|\n| ${firstPlan.name} eğitim kutusu aboneliği | ${formatTL(firstPlan.priceKurus)} |` : "", TOPLAM: firstPlan ? formatTL(firstPlan.priceKurus) : "", KARGO_UCRETI: "Dahil",
    TESLIM_SURESI_GUN: "30", KARGO_FIRMASI: "anlaşmalı kargo firması", SIPARIS_TARIHI: new Date().toLocaleDateString("tr-TR"), SIPARIS_NO: "ödeme sonrası verilecek",
  };
  const [preInfoHtml, agreementHtml] = await Promise.all([legalHtml("on-bilgilendirme-formu", vars), legalHtml("abonelik-sozlesmesi", vars)]);
  return (
    <div className="wrap" style={{ maxWidth: 820, paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Abonelik başlat", null]]} />
      <h1>Aboneliğini başlat</h1>
      {odeme === "basarisiz" && <div className="note" role="alert">Ödeme tamamlanamadı. Bilgilerini kontrol edip tekrar deneyebilirsin.</div>}
      <Wizard groups={groups.map((g) => ({ slug: g.slug, name: g.name, minMonths: g.minMonths, maxMonths: g.maxMonths, sellable: sellable(g.boxes), first: g.boxes[0]?.theme ?? "" }))}
        tags={tags.map((t) => ({ slug: t.slug, name: t.name, description: t.description }))} plans={ps.map((p) => ({ slug: p.slug, name: p.name, priceKurus: p.priceKurus, interval: p.interval }))}
        pilot={env.EDUCATION_SUBSCRIPTION === "pilot"} email={parent.email} defaults={{ fullName: parent.fullName ?? "", phone: parent.phone ?? "" }}
        preInfoHtml={preInfoHtml} agreementHtml={agreementHtml} />
    </div>
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { isFlagOn } from "@/lib/env";
import { ProductPhoto } from "@/components/ProductPhoto";
import { Art, Crumbs, Price, materialName } from "@/components/ui";
import { tint } from "@/components/art";
import { AddToCart } from "@/components/AddToCart";
import { toDecimalString } from "@baski/core/money";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const p = await db.product.findUnique({ where: { slug }, include: { category: true } });
  if (!p || !p.isActive || !isFlagOn(p.category.featureFlag)) return null;
  return p;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.name, description: p.description } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const hunting = p.category.featureFlag === "huntingAccessories";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, material: materialName(p.material),
    offers: { "@type": "Offer", priceCurrency: "TRY", price: toDecimalString(p.priceKurus), availability: "https://schema.org/MadeToOrder" },
  };
  return (
    <div className="wrap">
      <Crumbs items={[["Ana sayfa", "/"], [p.category.name, `/kategori/${p.category.slug}`], [p.name, null]]} />
      <div className="pp">
        <div className="pic" style={{ background: tint(p.color) }}><Art kind={p.art} color={p.color} label={p.name} /><ProductPhoto slug={p.slug} alt={p.name} /></div>
        <div>
          <h1 style={{ fontSize: "clamp(26px,3.4vw,38px)" }}>{p.name}</h1>
          <div className="price"><Price kurus={p.priceKurus} /></div>
          <div className="hint">KDV dahil · {p.leadTimeDays} iş gününde kargoda</div>
          <p style={{ marginTop: 16 }}>{p.description}</p>
          <dl>
            <dt>Malzeme</dt><dd>{materialName(p.material)}</dd>
            <dt>Ölçü</dt><dd>{p.sizeText}</dd>
            <dt>Üretim</dt><dd>Sivas'ta, siparişe göre basılır</dd>
          </dl>
          {p.isCustomMade && <div className="note blue">Bu ürün siparişine göre ölçülendirilir. Kişiye özel üretildiği için cayma hakkı kapsamında iade alınmaz; hatalı üründe ücretsiz yeniden basarız.</div>}
          {p.isLoadBearing && <div className="note">Yük taşıyan parça: karbon takviyeli naylonla basılır ve satıştan önce atışta test edilir. Atıştan önce montajı kontrol edin.</div>}
          {hunting && <div className="note">Bu ürün silah veya silah parçası değildir; ateşli silahın işleyişine etki etmez.</div>}
          <AddToCart productId={p.id} notePlaceholder={p.isCustomMade ? "Ölçü, model ya da yazı bilgisi" : "Renk tercihi, araç modeli…"}
            disabledReason={p.isLoadBearing && !p.fireTestedAt ? "Test aşamasında" : undefined} />
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}

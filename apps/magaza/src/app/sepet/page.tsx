import Link from "next/link";
import { getCart } from "@/lib/cart";
import { changeQuantity, removeItem } from "@/actions/cart";
import { Art, Crumbs, Price } from "@/components/ui";
import { ProductPhoto } from "@/components/ProductPhoto";
import { tint } from "@/components/art";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sepet" };

export default async function Page({ searchParams }: { searchParams: Promise<{ odeme?: string }> }) {
  const { odeme } = await searchParams;
  const { lines, totals: t } = await getCart();
  const payMsg = odeme === "basarisiz" ? "Ödeme tamamlanamadı; sepetin duruyor, tekrar deneyebilirsin." : odeme === "bulunamadi" ? "Ödeme oturumu bulunamadı." : null;
  if (!lines.length) {
    return <div className="wrap" style={{ padding: "48px 20px" }}><h1>Sepetin boş</h1><p>Hazır ürünlere göz atabilir ya da parçanı yaptırabilirsin.</p><Link className="btn" href="/urunler">Ürünlere git</Link></div>;
  }
  return (
    <div className="wrap">
      <Crumbs items={[["Ana sayfa", "/"], ["Sepet", null]]} />
      <h1>Sepet</h1>
      {payMsg && <div className="note" role="alert">{payMsg}</div>}
      <div className="two">
        <div>
          {lines.map((l) => (
            <div className="line" key={l.id}>
              <div className="thumb" style={{ background: tint(l.color) }}><Art kind={l.art} color={l.color} />{l.productSlug && <ProductPhoto slug={l.productSlug} alt={l.name} />}</div>
              <div>
                <div style={{ fontWeight: 600 }}>{l.name}</div>
                {l.note && <div className="hint">Not: {l.note}</div>}
                {l.isCustomMade && <div className="hint">Kişiye özel üretim</div>}
                {l.quoteId ? <div className="hint">1 adet, teklif</div> : (
                  <div className="qty" style={{ marginTop: 8 }}>
                    <form action={changeQuantity}><input type="hidden" name="itemId" value={l.id} /><input type="hidden" name="delta" value="-1" /><button aria-label="Azalt">−</button></form>
                    <span>{l.quantity}</span>
                    <form action={changeQuantity}><input type="hidden" name="itemId" value={l.id} /><input type="hidden" name="delta" value="1" /><button aria-label="Artır">+</button></form>
                  </div>
                )}
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700 }}><Price kurus={l.unitPriceKurus * l.quantity} /></div>
                <form action={removeItem}><input type="hidden" name="itemId" value={l.id} /><button className="sec" style={{ marginTop: 8, minHeight: 36, padding: "6px 12px" }}>Kaldır</button></form>
              </div>
            </div>
          ))}
        </div>
        <div className="card sum">
          <h3>Özet</h3>
          <div><span>Ara toplam</span><span><Price kurus={t.subtotal} /></span></div>
          <div><span>Kargo</span><span>{t.shipping ? <Price kurus={t.shipping} /> : "Ücretsiz"}</span></div>
          <div className="tot"><span>Toplam</span><span><Price kurus={t.total} /></span></div>
          {t.shipping > 0 && <p className="hint"><Price kurus={t.freeFrom - t.subtotal} /> daha ekle, kargo ücretsiz olsun.</p>}
          {t.belowMinimum
            ? <><div className="note">En düşük sipariş tutarı <Price kurus={t.minimum} />. Küçük siparişlerde kargo ve hazırlık maliyeti ürünü geçiyor.</div><button disabled style={{ width: "100%", marginTop: 10 }}>Ödemeye geç</button></>
            : <Link className="btn" href="/odeme" style={{ width: "100%", marginTop: 10 }}>Ödemeye geç</Link>}
        </div>
      </div>
    </div>
  );
}

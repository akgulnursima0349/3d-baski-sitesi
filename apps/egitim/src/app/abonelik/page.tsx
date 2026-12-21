import Link from "next/link";
import { plans } from "@/lib/catalog";
import { Crumbs, Price } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Abonelik planları" };

export default async function Page() {
  const ps = await plans();
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Abonelik", null]]} />
      <h1>Abonelik planları</h1>
      <div className="grid g3" style={{ marginTop: 20, maxWidth: 820 }}>
        {ps.map((p) => <div key={p.id} className="card plan"><h3>{p.name}</h3><div className="p"><Price kurus={p.priceKurus} /></div><div className="hint">{p.interval === "MONTHLY" ? "aylık, kargo dahil" : "yıllık, peşin"}</div><Link className="btn" href="/basla">Bu planla başla</Link></div>)}
      </div>
      <div className="card" style={{ marginTop: 24, maxWidth: 820 }}><h3>Bilmen gerekenler</h3><ul>
        <li>Kutular her ayın ilk haftasında kargoya verilir.</li>
        <li>Ödeme her dönem kayıtlı kredi kartından otomatik çekilir; çekimden 3 gün önce e-posta gönderilir.</li>
        <li>Hesabım sayfasından tek tıkla iptal edebilirsin; ödediğin dönemin kutusu yine gönderilir.</li>
        <li>İlk kutuyu teslim aldıktan sonra 14 gün içinde cayabilirsin.</li>
      </ul></div>
    </div>
  );
}

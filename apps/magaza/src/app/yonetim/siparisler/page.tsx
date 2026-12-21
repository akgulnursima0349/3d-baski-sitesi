import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { advanceOrder } from "@/actions/admin";
import { ORDER_STATUS_TR, orderMachine, type OrderStatus } from "@baski/core/state";
import { Price } from "@/components/ui";

export const dynamic = "force-dynamic";

const NEXT_LABEL: Partial<Record<OrderStatus, [OrderStatus, string]>> = {
  PAID: ["IN_PRODUCTION", "Üretime al"],
  IN_PRODUCTION: ["SHIPPED", "Kargoya ver"],
  SHIPPED: ["DELIVERED", "Teslim edildi"],
};

export default async function Page() {
  await requireAdmin();
  const orders = await db.order.findMany({ where: { status: { not: "PENDING_PAYMENT" } }, include: { items: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <h1>Siparişler</h1>
      {!orders.length && <p>Henüz ödenmiş sipariş yok.</p>}
      {orders.map((o) => {
        const s = o.status as OrderStatus;
        const nx = NEXT_LABEL[s];
        const addr = o.shippingAddress as { city?: string; district?: string; line1?: string };
        return (
          <div className="card" key={o.id} style={{ marginBottom: 12 }}>
            <div className="btn-row" style={{ justifyContent: "space-between" }}><h3 style={{ margin: 0 }}>{o.number} · {o.fullName}</h3><span className="pill">{ORDER_STATUS_TR[s]}</span></div>
            <div className="kv" style={{ marginTop: 10 }}>
              <span>Tarih</span><span>{o.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</span>
              <span>Ürünler</span><span>{o.items.map((i) => `${i.nameSnapshot} × ${i.quantity}${i.note ? ` (${i.note})` : ""}`).join(", ")}</span>
              <span>Tutar</span><span><Price kurus={o.totalKurus} /></span>
              <span>Adres</span><span>{addr.line1}, {addr.district} / {addr.city} · {o.phone}</span>
              {o.trackingNumber && <><span>Kargo</span><span>{o.carrier} {o.trackingNumber}</span></>}
            </div>
            {nx && orderMachine.can(s, nx[0]) && (
              <form action={advanceOrder} className="btn-row" style={{ marginTop: 12 }}>
                <input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value={nx[0]} />
                {nx[0] === "SHIPPED" && <><input name="carrier" placeholder="Kargo firması" aria-label="Kargo firması" required style={{ maxWidth: 200 }} /><input name="tracking" placeholder="Takip numarası" aria-label="Takip numarası" required style={{ maxWidth: 220 }} /></>}
                <button>{nx[1]}</button>
              </form>
            )}
          </div>
        );
      })}
    </>
  );
}

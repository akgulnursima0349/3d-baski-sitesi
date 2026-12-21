import { notFound } from "next/navigation";
import Link from "next/link";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { ORDER_STATUS_TR, type OrderStatus } from "@baski/core/state";
import { Price } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sipariş", robots: { index: false } };

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function Page({ params, searchParams }: { params: Promise<{ no: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ no }, { t }] = await Promise.all([params, searchParams]);
  const o = await db.order.findUnique({ where: { number: no }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o || !t || !same(t, o.accessToken)) notFound();
  const paid = o.status !== "PENDING_PAYMENT" && o.status !== "CANCELLED";
  return (
    <div className="wrap" style={{ padding: "40px 20px", maxWidth: 760 }}>
      {paid ? <div className="note green" style={{ fontSize: 17 }}>Siparişin alındı. Sipariş numaran <strong>{o.number}</strong>.</div> : <div className="note">Bu siparişin ödemesi tamamlanmadı.</div>}
      <h1 style={{ marginTop: 20 }}>{paid ? `Teşekkürler, ${o.fullName.split(" ")[0]}` : `Sipariş ${o.number}`}</h1>
      <p>Durum: <strong>{ORDER_STATUS_TR[o.status as OrderStatus]}</strong>{o.trackingNumber && <> · Kargo takip: {o.carrier} {o.trackingNumber}</>}</p>
      {paid && <p>Siparişin üretime alındığında ve kargoya verildiğinde e-posta ile haber vereceğiz. Bu sayfanın bağlantısını saklarsan durumu buradan da izleyebilirsin.</p>}
      <div className="card sum">
        {o.items.map((i) => <div key={i.id}><span>{i.nameSnapshot} × {i.quantity}{i.note ? ` (${i.note})` : ""}</span><span><Price kurus={i.unitPriceKurus * i.quantity} /></span></div>)}
        <div><span>Kargo</span><span>{o.shippingKurus ? <Price kurus={o.shippingKurus} /> : "Ücretsiz"}</span></div>
        <div className="tot"><span>Toplam</span><span><Price kurus={o.totalKurus} /></span></div>
      </div>
      <h3 style={{ marginTop: 24 }}>Geçmiş</h3>
      <ul>{o.events.map((e) => <li key={e.id}>{e.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}: {e.message}</li>)}</ul>
      <p style={{ marginTop: 20 }}><Link className="btn sec" href="/urunler">Alışverişe devam et</Link></p>
    </div>
  );
}

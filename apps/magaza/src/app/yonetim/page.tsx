import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { quoteTitle } from "@/lib/cart";
import { QUOTE_STATUS_TR, type QuoteStatus } from "@baski/core/state";
import { Price } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const [open, toProduce, revenue, recent] = await Promise.all([
    db.quoteRequest.findMany({ where: { status: { in: ["NEW", "IN_REVIEW", "NEEDS_INFO"] } }, orderBy: { createdAt: "asc" } }),
    db.order.count({ where: { status: { in: ["PAID", "IN_PRODUCTION"] } } }),
    db.order.aggregate({ where: { status: { in: ["PAID", "IN_PRODUCTION", "SHIPPED", "DELIVERED"] }, createdAt: { gte: monthStart } }, _sum: { totalKurus: true } }),
    db.quoteRequest.findMany({ where: { status: { in: ["OFFERED", "ACCEPTED", "PAID"] } }, orderBy: { updatedAt: "desc" }, take: 10 }),
  ]);
  const late = (d: Date) => Date.now() - d.getTime() > 24 * 3600 * 1000;
  return (
    <>
      <h1>Bugün</h1>
      <div className="grid g3" style={{ margin: "18px 0 28px" }}>
        <div className="card"><div className="hint">Yanıt bekleyen teklif</div><div className="est">{open.length}</div></div>
        <div className="card"><div className="hint">Üretilecek ya da kargolanacak sipariş</div><div className="est">{toProduce}</div></div>
        <div className="card"><div className="hint">Bu ayki ciro</div><div className="est"><Price kurus={revenue._sum.totalKurus ?? 0} /></div></div>
      </div>
      <h2>Yanıt bekleyen teklifler</h2>
      {open.length ? (
        <div className="scroll"><table><thead><tr><th>No</th><th>Tür</th><th>Müşteri</th><th>Geldiği zaman</th></tr></thead><tbody>
          {open.map((q) => <tr key={q.id}><td><Link href={`/yonetim/teklifler/${q.number}`}>{q.number}</Link></td><td>{quoteTitle(q.kind, "").replace(" ()", "")}</td><td>{q.fullName}<br /><span className="hint">{q.contactPreference === "EMAIL" ? q.email : q.phone}</span></td>
            <td style={late(q.createdAt) ? { color: "var(--danger)", fontWeight: 600 } : undefined}>{q.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}{late(q.createdAt) && " (24 saati geçti)"}</td></tr>)}
        </tbody></table></div>
      ) : <p>Bekleyen teklif yok.</p>}
      <h2 style={{ marginTop: 28 }}>Son teklifler</h2>
      {recent.length ? <ul>{recent.map((q) => <li key={q.id}><Link href={`/yonetim/teklifler/${q.number}`}>{q.number}</Link> · {q.fullName} · {QUOTE_STATUS_TR[q.status as QuoteStatus]}{q.offeredPriceKurus ? <> · <Price kurus={q.offeredPriceKurus} /></> : null}</li>)}</ul> : <p>Henüz yok.</p>}
    </>
  );
}

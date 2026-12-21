import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { requireAdmin } from "@/lib/auth";
import { quoteTitle } from "@/lib/cart";
import { setQuoteStatus } from "@/actions/admin";
import { OfferForm } from "@/components/admin/forms";
import { QUOTE_STATUS_TR, quoteMachine, type QuoteStatus } from "@baski/core/state";
import { formatTL } from "@baski/core/money";
import { FIGURE_SIZES } from "@/lib/figure";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ no: string }> }) {
  await requireAdmin();
  const { no } = await params;
  const q = await db.quoteRequest.findUnique({ where: { number: no }, include: { files: true } });
  if (!q) notFound();
  const status = q.status as QuoteStatus;
  const link = `${env.NEXT_PUBLIC_SITE_URL}/teklif/${q.number}?t=${q.accessToken}`;
  const figure = FIGURE_SIZES.find((s) => s.label === q.figureSize);
  const suggested = q.offeredPriceKurus ?? figure?.priceKurus ?? (q.estimateMinKurus && q.estimateMaxKurus ? Math.round((q.estimateMinKurus + q.estimateMaxKurus) / 2 / 1000) * 1000 : 45000);
  const wa = q.phone ? q.phone.replace(/\D/g, "").replace(/^0/, "90") : null;
  const waText = encodeURIComponent(`Merhaba ${q.fullName.split(" ")[0]}, ${q.number} numaralı talebiniz için teklifimiz hazır: ${link}`);
  const stats = q.modelStats as { server?: { grams: number; hoursMin: number; hoursMax: number; triangles: number; watertight: boolean | null } | null } | null;
  return (
    <>
      <h1>{quoteTitle(q.kind, q.number)}</h1>
      <p><span className="pill">{QUOTE_STATUS_TR[status]}</span></p>
      <div className="two">
        <div>
          <div className="card">
            <div className="kv">
              <span>Müşteri</span><span>{q.fullName} · {q.email}{q.phone && ` · ${q.phone}`}</span>
              <span>Tercih</span><span>{{ EMAIL: "E-posta", WHATSAPP: "WhatsApp", PHONE: "Telefon" }[q.contactPreference]}</span>
              <span>Talep</span><span>{q.description}</span>
              {q.usageLocation && <><span>Kullanım</span><span>{q.usageLocation}</span></>}
              {q.heatExposure && <><span>Isı</span><span>{q.heatExposure}</span></>}
              {q.figureSize && <><span>Boy</span><span>{q.figureSize}</span></>}
              {q.dimensions && <><span>Ölçü</span><span>{q.dimensions}</span></>}
              {q.material && <><span>Malzeme</span><span>{q.material}</span></>}
              <span>Adet</span><span>{q.quantity}</span>
              {q.estimateMinKurus && q.estimateMaxKurus && <><span>Site tahmini</span><span>{formatTL(q.estimateMinKurus)} – {formatTL(q.estimateMaxKurus)}</span></>}
              {stats?.server && <><span>Sunucu hesabı</span><span>{Math.round(stats.server.grams)} g, {stats.server.hoursMin.toFixed(1)}–{stats.server.hoursMax.toFixed(1)} saat, {stats.server.triangles.toLocaleString("tr-TR")} üçgen{stats.server.watertight === false && ", ağ açık"}</span></>}
            </div>
          </div>
          <h3 style={{ marginTop: 18 }}>Dosyalar</h3>
          <div className="thumbs">
            {q.files.map((f) => f.kind === "PHOTO"
              // eslint-disable-next-line @next/next/no-img-element
              ? <a key={f.id} href={`/yonetim/dosya/${f.id}`} target="_blank"><img src={`/yonetim/dosya/${f.id}`} alt={f.originalName} style={{ width: 140, height: 140 }} /></a>
              : <a key={f.id} className="btn sec" href={`/yonetim/dosya/${f.id}`}>{f.originalName} indir</a>)}
          </div>
        </div>
        <div className="card">
          {quoteMachine.can(status, "OFFERED") ? <><h3>Teklif ver</h3><OfferForm number={q.number} suggested={(suggested / 100).toString()} /></> : q.offeredPriceKurus ? <p>Verilen teklif: <strong>{formatTL(q.offeredPriceKurus)}</strong>, {q.offeredLeadDays} iş günü.</p> : null}
          <h3 style={{ marginTop: 18 }}>Müşteriye bağlantı</h3>
          <p className="hint" style={{ wordBreak: "break-all" }}>{link}</p>
          {wa && <a className="btn sec" href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noreferrer">WhatsApp'ta mesajı aç</a>}
          <div className="btn-row" style={{ marginTop: 14 }}>
            {quoteMachine.can(status, "NEEDS_INFO") && <form action={setQuoteStatus}><input type="hidden" name="number" value={q.number} /><input type="hidden" name="to" value="NEEDS_INFO" /><button className="sec">Bilgi bekleniyor</button></form>}
            {quoteMachine.can(status, "IN_REVIEW") && <form action={setQuoteStatus}><input type="hidden" name="number" value={q.number} /><input type="hidden" name="to" value="IN_REVIEW" /><button className="sec">İncelemeye al</button></form>}
            {quoteMachine.can(status, "REJECTED") && <form action={setQuoteStatus}><input type="hidden" name="number" value={q.number} /><input type="hidden" name="to" value="REJECTED" /><button className="sec">Reddet</button></form>}
          </div>
        </div>
      </div>
    </>
  );
}

import { notFound } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { quoteTitle } from "@/lib/cart";
import { QUOTE_STATUS_TR, type QuoteStatus } from "@baski/core/state";
import { acceptQuote, rejectQuote } from "@/actions/quoteCustomer";
import { Crumbs, Price } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Teklif", robots: { index: false } };

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function Page({ params, searchParams }: { params: Promise<{ no: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ no }, { t }] = await Promise.all([params, searchParams]);
  const q = await db.quoteRequest.findUnique({ where: { number: no }, include: { files: true } });
  if (!q || !t || !same(t, q.accessToken)) notFound();
  const status = q.status as QuoteStatus;
  const expired = status === "OFFERED" && q.offerExpiresAt && q.offerExpiresAt < new Date();
  const hidden = (
    <><input type="hidden" name="number" value={q.number} /><input type="hidden" name="token" value={t} /></>
  );
  return (
    <div className="wrap" style={{ maxWidth: 820, paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], [`Teklif ${q.number}`, null]]} />
      <h1>{quoteTitle(q.kind, q.number)}</h1>
      <p><span className={`pill ${status === "PAID" ? "PAID" : status === "OFFERED" ? "OFFERED" : status === "REJECTED" ? "REJECTED" : "NEW"}`}>{expired ? "Süresi doldu" : QUOTE_STATUS_TR[status]}</span></p>
      {(status === "NEW" || status === "IN_REVIEW") && <div className="note green">Talebin alındı. En geç 24 saat içinde {q.contactPreference === "WHATSAPP" ? "WhatsApp'tan" : q.contactPreference === "PHONE" ? "telefonla" : "e-postayla"} fiyat ileteceğiz. Bu sayfanın bağlantısını saklarsan teklifi buradan da görebilirsin.</div>}
      {status === "OFFERED" && !expired && q.offeredPriceKurus && (
        <div className="card" style={{ borderColor: "#f0a43a" }}>
          <h3>Teklif: <Price kurus={q.offeredPriceKurus} /></h3>
          <p>Teslim: {q.offeredLeadDays} iş günü içinde kargoda. Teklif {q.offerExpiresAt?.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar geçerli.{q.offerNote && <><br />Not: {q.offerNote}</>}</p>
          {q.proofPrintNeeded && <p className="hint">Ölçüyü önce bir prova baskıyla teyit edip son baskıyı yapıyoruz.</p>}
          <p className="hint">Kişiye özel üretim olduğu için cayma hakkı kapsamında iade alınmaz; hatalı üründe ücretsiz yeniden basarız.</p>
          <div className="btn-row">
            <form action={acceptQuote}>{hidden}<button>Kabul et ve sepete ekle</button></form>
            <form action={rejectQuote}>{hidden}<button className="sec">Reddet</button></form>
          </div>
        </div>
      )}
      {status === "ACCEPTED" && <form action={acceptQuote} className="note blue">{hidden}Teklifi kabul ettin. <button className="sec">Sepete git</button></form>}
      <div className="card" style={{ marginTop: 18 }}>
        <h3>Talep</h3>
        <div className="kv">
          <span>Açıklama</span><span>{q.description}</span>
          {q.usageLocation && <><span>Kullanım</span><span>{q.usageLocation}</span></>}
          {q.figureSize && <><span>Boy</span><span>{q.figureSize}</span></>}
          {q.dimensions && <><span>Ölçü</span><span>{q.dimensions}</span></>}
          {q.material && <><span>Malzeme</span><span>{q.material}</span></>}
          <span>Adet</span><span>{q.quantity}</span>
          <span>Dosyalar</span><span>{q.files.map((f) => f.originalName).join(", ")}</span>
          {q.estimateMinKurus && q.estimateMaxKurus && <><span>Tahmin</span><span><Price kurus={q.estimateMinKurus} /> – <Price kurus={q.estimateMaxKurus} /></span></>}
        </div>
      </div>
    </div>
  );
}

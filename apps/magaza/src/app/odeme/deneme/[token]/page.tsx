import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { completeFakePayment } from "@/actions/order";
import { Price } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Deneme ödemesi", robots: { index: false } };

/** Gerçek ödeme kuruluşunun barındırdığı sayfanın yerine geçen deneme sayfası. Kart bilgisi istenmez. */
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const s = await db.paymentSession.findUnique({ where: { token: decodeURIComponent(token) } });
  if (!s || s.status !== "PENDING") notFound();
  return (
    <div className="wrap" style={{ maxWidth: 560, padding: "48px 20px" }}>
      <div className="card">
        <p className="pill">Deneme ödeme sayfası</p>
        <h1 style={{ fontSize: 28, marginTop: 12 }}>Sipariş {s.reference}</h1>
        <p className="est"><Price kurus={s.amountKurus} /></p>
        <p className="hint">Bu sayfa gerçek sitede ödeme kuruluşunun güvenli kart sayfasıyla değişecek. Şu an hiçbir karttan para çekilmez.</p>
        <form action={completeFakePayment} className="btn-row" style={{ marginTop: 16 }}>
          <input type="hidden" name="token" value={s.token} />
          <button name="outcome" value="SUCCESS">Ödemeyi onayla (deneme)</button>
          <button name="outcome" value="FAILURE" className="sec">Başarısız ödeme dene</button>
        </form>
      </div>
    </div>
  );
}

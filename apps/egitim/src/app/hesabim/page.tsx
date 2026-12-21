import Link from "next/link";
import { requireParent } from "@/lib/parent";
import { db } from "@/lib/db";
import { cancelSubscription } from "@/actions/subscribe";
import { logoutParent } from "@/actions/login";
import { Crumbs, Price } from "@/components/ui";
import { nextBox } from "@/lib/schedule";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hesabım", robots: { index: false } };

const STATUS: Record<string, string> = { PENDING: "Ödeme bekleniyor", ACTIVE: "Aktif", PAST_DUE: "Ödeme alınamadı", PAUSED: "Donduruldu", CANCELLED: "İptal edildi", EXPIRED: "Sona erdi" };

export default async function Page({ searchParams }: { searchParams: Promise<{ yeni?: string; iptal?: string }> }) {
  const parent = await requireParent("/hesabim");
  const q = await searchParams;
  const [subs, groups, tags] = await Promise.all([
    db.subscription.findMany({ where: { parentId: parent.id, status: { not: "PENDING" } }, include: { child: true, plan: true, shipments: { orderBy: { plannedFor: "asc" } } }, orderBy: { createdAt: "desc" } }),
    db.ageGroup.findMany({ orderBy: { sortOrder: "asc" }, include: { boxes: true } }),
    db.needTag.findMany(),
  ]);
  const order = groups.map((g) => g.slug);
  const theme = (slug: string, i: number) => groups.find((g) => g.slug === slug)?.boxes.find((b) => b.monthIndex === i)?.theme ?? "";
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Hesabım", null]]} />
      <div className="btn-row" style={{ justifyContent: "space-between" }}><h1 style={{ margin: 0 }}>Hesabım</h1><form action={logoutParent}><button className="sec">Çıkış</button></form></div>
      <p className="hint">{parent.email}</p>
      {q.yeni && <div className="note green" role="status">Aboneliğin başladı. İlk kutunun kargo tarihini aşağıda görebilirsin.</div>}
      {q.iptal && <div className="note" role="status">Aboneliğin iptal edildi. Ödediğin dönemin kutusu gönderilecek.</div>}
      {!subs.length && <p>Henüz aboneliğin yok. <Link href="/basla">Hemen başla</Link></p>}
      {subs.map((s) => {
        const upcoming: { ageGroupSlug: string; monthIndex: number }[] = [];
        let cur: { ageGroupSlug: string; monthIndex: number } | null = { ageGroupSlug: s.currentAgeGroupSlug, monthIndex: s.nextBoxIndex };
        for (let i = 0; i < 3 && cur; i++) { upcoming.push(cur); cur = nextBox(cur, order); }
        const live = ["ACTIVE", "PAST_DUE", "PAUSED"].includes(s.status);
        return (
          <div className="card" key={s.id} style={{ marginTop: 16 }}>
            <div className="btn-row" style={{ justifyContent: "space-between" }}><h3 style={{ margin: 0 }}>{s.child.nickname} · {groups.find((g) => g.slug === s.currentAgeGroupSlug)?.name}</h3><span className={`pill ${live ? "PAID" : "REJECTED"}`}>{STATUS[s.status]}</span></div>
            <div className="kv" style={{ marginTop: 10 }}>
              <span>Abonelik no</span><span>{s.number}</span>
              <span>Plan</span><span>{s.plan.name}, <Price kurus={s.plan.priceKurus} /></span>
              <span>Tercihler</span><span>{s.child.needTagSlugs.length ? s.child.needTagSlugs.map((n) => tags.find((t) => t.slug === n)?.name).join(", ") : "Standart kutu"}</span>
              {s.shipments[0] && <><span>İlk kutu kargo</span><span>{s.shipments[0].plannedFor.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</span></>}
            </div>
            {live && <>
              <h3 style={{ marginTop: 16 }}>Sıradaki kutular</h3>
              <div className="months">{upcoming.map((u, i) => <div key={i} className="month"><div className="m">{i === 0 ? "Sıradaki" : `${i + 1}. sırada`}</div><strong>{theme(u.ageGroupSlug, u.monthIndex)}</strong></div>)}</div>
              <form action={cancelSubscription} className="btn-row" style={{ marginTop: 16 }}><input type="hidden" name="id" value={s.id} /><button className="sec">Aboneliği iptal et</button><span className="hint">İptal tek tıkla olur; ödediğin dönemin kutusu yine gönderilir.</span></form>
            </>}
          </div>
        );
      })}
    </div>
  );
}

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { createInvite, logout, markShipped } from "@/actions/admin";
import { sellable } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yönetim", robots: { index: false } };

export default async function Page() {
  await requireAdmin();
  const [groups, tags, active, planned, waitlist, invites] = await Promise.all([
    db.ageGroup.findMany({ orderBy: { sortOrder: "asc" }, include: { boxes: { orderBy: { monthIndex: "asc" } } } }),
    db.needTag.findMany(),
    db.subscription.count({ where: { status: "ACTIVE" } }),
    db.boxShipment.findMany({ where: { status: "PLANNED" }, orderBy: { plannedFor: "asc" }, include: { subscription: { include: { child: true, parent: true } } } }),
    db.waitlistEntry.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    db.inviteCode.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const gName = (s: string) => groups.find((g) => g.slug === s)?.name ?? s;
  const theme = (s: string, i: number) => groups.find((g) => g.slug === s)?.boxes.find((b) => b.monthIndex === i)?.theme ?? "";
  const tName = (s: string) => tags.find((t) => t.slug === s)?.name ?? s;
  const grouped = new Map<string, typeof planned>();
  for (const p of planned) {
    const k = `${gName(p.ageGroupSlug)} · ${p.monthIndex}. kutu · ${theme(p.ageGroupSlug, p.monthIndex)}`;
    grouped.set(k, [...(grouped.get(k) ?? []), p]);
  }
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <div className="btn-row" style={{ justifyContent: "space-between", marginTop: 18 }}><h1 style={{ margin: 0 }}>Yönetim</h1><form action={logout}><button className="sec">Çıkış</button></form></div>
      <div className="grid g3" style={{ margin: "18px 0 28px" }}>
        <div className="card"><div className="hint">Aktif abone</div><div className="est">{active}</div></div>
        <div className="card"><div className="hint">Basılacak kutu</div><div className="est">{planned.length}</div></div>
        <div className="card"><div className="hint">Tahmini baskı süresi</div><div className="est">{planned.length * 10} saat</div></div>
      </div>

      <h2>Üretim listesi</h2>
      {grouped.size ? [...grouped.entries()].map(([k, list]) => (
        <div className="card" key={k} style={{ marginBottom: 12 }}>
          <h3>{k} · {list.length} kutu</h3>
          <div className="scroll"><table><thead><tr><th>Kargo günü</th><th>Çocuk</th><th>Uyarlama</th><th>Adres</th><th>Kargo</th></tr></thead><tbody>
            {list.map((p) => { const a = p.subscription.shippingAddress as { fullName?: string; city?: string; line1?: string; phone?: string };
              return <tr key={p.id}><td>{p.plannedFor.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</td><td>{p.subscription.child.nickname}</td>
                <td>{p.subscription.child.needTagSlugs.length ? p.subscription.child.needTagSlugs.map((n) => <span key={n} className="tag">{tName(n)}</span>) : "Standart"}</td>
                <td>{a.fullName}<br /><span className="hint">{a.line1}, {a.city} · {a.phone}</span></td>
                <td><form action={markShipped} className="btn-row"><input type="hidden" name="id" value={p.id} /><input name="tracking" placeholder="Takip no" aria-label="Takip numarası" required style={{ maxWidth: 150 }} /><button className="sec">Kargolandı</button></form></td></tr>; })}
          </tbody></table></div>
        </div>
      )) : <p>Basılacak kutu yok.</p>}

      <h2 style={{ marginTop: 28 }}>Satış kapısı</h2>
      <p className="hint">Bir yaş grubu, ilk 3 kutusu öğretmen onaylı ve uygunluk belgeli olmadan satışa açılmaz.</p>
      <div className="scroll"><table><thead><tr><th>Yaş grubu</th><th>Onaylı kutu</th><th>Belgeli kutu</th><th>Satışta</th></tr></thead><tbody>
        {groups.map((g) => <tr key={g.id}><td>{g.name}</td><td>{g.boxes.filter((b) => b.isReady).length} / 12</td><td>{g.boxes.filter((b) => b.conformityDocDate).length} / 12</td><td>{sellable(g.boxes) ? "Evet" : "Hayır"}</td></tr>)}
      </tbody></table></div>

      <h2 style={{ marginTop: 28 }}>Pilot davet kodları</h2>
      <form action={createInvite} className="btn-row"><input name="note" placeholder="Not (ör. aile adı)" aria-label="Not" style={{ maxWidth: 260 }} /><button>Yeni kod üret</button></form>
      {invites.length > 0 && <div className="scroll" style={{ marginTop: 12 }}><table><thead><tr><th>Kod</th><th>Not</th><th>Durum</th></tr></thead><tbody>{invites.map((i) => <tr key={i.code}><td><code>{i.code}</code></td><td>{i.note}</td><td>{i.usedAt ? "Kullanıldı" : "Boşta"}</td></tr>)}</tbody></table></div>}

      <h2 style={{ marginTop: 28 }}>Bekleme listesi ({waitlist.length})</h2>
      {waitlist.length ? <div className="scroll"><table><thead><tr><th>E-posta</th><th>Yaş grubu</th><th>Şehir</th><th>Haber istiyor</th></tr></thead><tbody>
        {waitlist.map((w) => <tr key={w.id}><td>{w.email}</td><td>{gName(w.ageGroupSlug)}</td><td>{w.city}</td><td>{w.notifyOptIn ? "Evet" : "Hayır"}</td></tr>)}
      </tbody></table></div> : <p>Liste boş.</p>}
    </div>
  );
}

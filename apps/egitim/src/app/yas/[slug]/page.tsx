import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { Crumbs } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = await db.ageGroup.findUnique({ where: { slug }, include: { boxes: { orderBy: { monthIndex: "asc" } } } });
  if (!g || !g.isActive) notFound();
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Yaş grupları", "/#yaslar"], [g.name, null]]} />
      <h1>{g.name} için 12 aylık plan</h1>
      <p className="hint">Kesik çizgili kutular öğretmen onayına gidecek taslaklardır.</p>
      <div className="months" style={{ marginTop: 20 }}>
        {g.boxes.map((b) => (
          <div key={b.id} className={`month ${b.isReady ? "" : "draft"}`}>
            <div className="m">{b.monthIndex}. ay{b.isReady ? "" : " · taslak"}</div>
            <h3 style={{ marginTop: 6 }}>{b.theme}</h3><p>{b.contents}</p>
            <div>{b.skills.map((s) => <span key={s} className="tag">{s}</span>)}</div>
          </div>
        ))}
      </div>
      {g.minMonths < 48 && <div className="note" style={{ marginTop: 20 }}>Bu yaş grubunda tüm parçalar yutulamayacak boyutta tasarlanır ve kutuda "36 ay altı çocuklar için uygun değildir" uyarısı bulunur.</div>}
      {slug === "1-sinif" && <div className="note blue" style={{ marginTop: 20 }}>Ses-harf küpleri MEB ilk okuma-yazma ses gruplarını izler: e l a k i n, o m u t ü y, ö r ı d s b, z ç g ş c p, h ğ v f j.</div>}
      <p style={{ marginTop: 24 }}><Link className="btn" href="/basla">{g.name} için başla</Link></p>
    </div>
  );
}

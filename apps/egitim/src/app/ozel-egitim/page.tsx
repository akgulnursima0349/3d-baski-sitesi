import { needTags } from "@/lib/catalog";
import { Crumbs } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Özel eğitim" };

export default async function Page() {
  const tags = await needTags();
  return (
    <div className="wrap" style={{ maxWidth: 900, paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Özel eğitim", null]]} />
      <h1>Özel eğitim alan çocuklar için</h1>
      <p>Özel eğitimi ayrı bir yaş grubu olarak değil, her kutunun üstüne eklenen bir uyarlama olarak düşünüyoruz. Çocuğun hangi yaş grubundaysa o ayın temasını alır; senin seçtiğin tercihlere göre parçalar uyarlanır.</p>
      <div className="note green">Tanı, RAM raporu, sağlık raporu ya da ilaç bilgisi istemiyoruz. Yalnızca çocuğunun hangi tür materyalle daha rahat çalıştığını seçmen yeterli.</div>
      <div className="needs" style={{ marginTop: 20 }}>{tags.map((t) => <div key={t.id} className="card"><h3>{t.name}</h3><p>{t.description}</p></div>)}</div>
    </div>
  );
}

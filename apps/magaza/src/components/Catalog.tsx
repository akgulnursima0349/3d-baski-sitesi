import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { isFlagOn } from "@/lib/env";
import { Crumbs, ProductCard } from "@/components/ui";


export async function CatalogView({ slug }: { slug?: string }) {
  const cats = (await db.category.findMany({ orderBy: { sortOrder: "asc" } })).filter((c) => isFlagOn(c.featureFlag));
  const cat = slug ? cats.find((c) => c.slug === slug) : null;
  if (slug && !cat) notFound();
  const products = await db.product.findMany({
    where: { isActive: true, categoryId: cat ? cat.id : { in: cats.map((c) => c.id) } },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
  });
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <Crumbs items={cat ? [["Ana sayfa", "/"], ["Ürünler", "/urunler"], [cat.name, null]] : [["Ana sayfa", "/"], ["Ürünler", null]]} />
      <h1>{cat ? cat.name : "Tüm ürünler"}</h1>
      <p className="hint">{cat ? cat.description : "Hazır ürünlerimiz. Aradığını bulamazsan parçanı yaptırabilirsin."}</p>
      <div className="cats" style={{ margin: "18px 0 22px" }}>
        <Link className={`chip ${cat ? "" : "on"}`} href="/urunler">Tümü</Link>
        {cats.map((c) => <Link key={c.id} className={`chip ${cat?.id === c.id ? "on" : ""}`} href={`/kategori/${c.slug}`}>{c.name}</Link>)}
      </div>
      {cat?.featureFlag === "huntingAccessories" && <div className="note">Silahın ana parçaları, susturucu, şarjör ve lazer nişangah hiçbir zaman basılmaz. Bu kategorideki ürünler silah veya silah parçası değildir.</div>}
      {products.length ? <div className="grid g4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p>Bu kategoride şu an ürün yok.</p>}
    </div>
  );
}


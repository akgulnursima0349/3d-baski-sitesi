import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ProductForm, type ProductFormValue } from "@/components/admin/forms";
import { ALLOWED_ACCESSORY_TYPES } from "@/lib/forbidden";

export const dynamic = "force-dynamic";

const ARTS = ["handle", "latch", "hook", "clip", "phone", "cup", "tray", "pegs", "name", "pot", "rings", "cap", "cradle", "box"];

export default async function Page() {
  await requireAdmin();
  const [cats, products] = await Promise.all([db.category.findMany({ orderBy: { sortOrder: "asc" } }), db.product.findMany({ orderBy: [{ categoryId: "asc" }, { name: "asc" }] })]);
  const blank: ProductFormValue = { name: "", slug: "", categoryId: cats[0]?.id ?? "", description: "", price: "", material: "PLA", sizeText: "", leadTimeDays: 3, licenseNote: "", art: "box", color: "#1f6feb", isActive: false, isFeatured: false, isCustomMade: false, isLoadBearing: false, fireTested: false, allowedAccessoryType: "" };
  const categories = cats.map((c) => ({ id: c.id, name: c.name }));
  return (
    <>
      <h1>Ürünler</h1>
      <details open={!products.length}><summary>Yeni ürün ekle</summary><div style={{ marginTop: 12 }}><ProductForm v={blank} categories={categories} accessoryTypes={ALLOWED_ACCESSORY_TYPES} arts={ARTS} /></div></details>
      <h2 style={{ marginTop: 24 }}>Mevcut ürünler ({products.length})</h2>
      {products.map((p) => (
        <details key={p.id}>
          <summary>{p.name} · {(p.priceKurus / 100).toLocaleString("tr-TR")} TL {p.isActive ? "" : "(satışta değil)"}</summary>
          <div style={{ marginTop: 12 }}>
            <ProductForm categories={categories} accessoryTypes={ALLOWED_ACCESSORY_TYPES} arts={ARTS} v={{
              id: p.id, name: p.name, slug: p.slug, categoryId: p.categoryId, description: p.description, price: (p.priceKurus / 100).toString().replace(".", ","), material: p.material, sizeText: p.sizeText,
              leadTimeDays: p.leadTimeDays, licenseNote: p.licenseNote, art: p.art, color: p.color, isActive: p.isActive, isFeatured: p.isFeatured, isCustomMade: p.isCustomMade,
              isLoadBearing: p.isLoadBearing, fireTested: !!p.fireTestedAt, allowedAccessoryType: p.allowedAccessoryType ?? "",
            }} />
          </div>
        </details>
      ))}
    </>
  );
}

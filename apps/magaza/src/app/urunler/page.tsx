import { CatalogView } from "@/components/Catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ürünler" };

export default function Page() {
  return <CatalogView />;
}

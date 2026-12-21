import { ModelUpload } from "@/components/ModelUpload";
import { Crumbs } from "@/components/ui";

export const metadata = { title: "Model yükle, fiyat al" };

export default function Page() {
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Model yükle, fiyat al", null]]} />
      <h1>Model yükle, fiyat al</h1>
      <p className="hint">STL ya da 3MF dosyanı yükle; ölçüsünü, hacmini ve tahmini fiyatını hemen gör. Kesin fiyatı 24 saat içinde iletiriz.</p>
      <ModelUpload />
    </div>
  );
}

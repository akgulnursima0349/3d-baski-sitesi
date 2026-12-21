import { PartForm } from "@/components/PartForm";
import { Crumbs } from "@/components/ui";

export const metadata = { title: "Parçanı yaptır", description: "Kırılan parçanın fotoğrafını ve ölçüsünü gönder, 24 saat içinde fiyat verelim." };

export default function Page() {
  return (
    <div className="wrap" style={{ maxWidth: 820, paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Parçanı yaptır", null]]} />
      <h1>Parçanı yaptır</h1>
      <p className="hint">Kırılan ya da kaybolan parçanın fotoğrafını ve ölçüsünü gönder; modeli biz çizelim, 24 saat içinde fiyat verelim.</p>
      <PartForm />
    </div>
  );
}

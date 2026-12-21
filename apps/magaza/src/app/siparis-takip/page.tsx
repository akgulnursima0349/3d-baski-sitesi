import { TrackForm } from "@/components/TrackForm";
import { Crumbs } from "@/components/ui";

export const metadata = { title: "Sipariş takibi" };

export default function Page() {
  return <div className="wrap" style={{ paddingBottom: 48 }}><Crumbs items={[["Ana sayfa", "/"], ["Sipariş takibi", null]]} /><h1>Sipariş takibi</h1><p className="hint">Teklif ya da sipariş numaranı ve e-postanı yaz.</p><TrackForm /></div>;
}

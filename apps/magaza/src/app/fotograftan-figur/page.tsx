import { FigureForm } from "@/components/FigureForm";
import { Crumbs } from "@/components/ui";
import { FIGURE_SIZES } from "@/lib/figure";

export const metadata = { title: "Fotoğraftan figür" };


export default function Page() {
  return (
    <div className="wrap" style={{ maxWidth: 820, paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Fotoğraftan figür", null]]} />
      <h1>Fotoğraftan figür</h1>
      <p className="hint">Evcil hayvanının, evinin ya da sevdiğin bir nesnenin fotoğrafından figür basıyoruz. Baskıdan önce önizlemeyi onayına sunuyoruz; beğenmezsen ödeme yapmazsın.</p>
      <FigureForm sizes={FIGURE_SIZES} />
    </div>
  );
}

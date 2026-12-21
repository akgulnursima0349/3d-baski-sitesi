import { FAQ } from "./faq";
import { Crumbs } from "@/components/ui";

export const metadata = { title: "Sık sorulan sorular" };

export default function Page() {
  return <div className="wrap" style={{ maxWidth: 860, paddingBottom: 48 }}><Crumbs items={[["Ana sayfa", "/"], ["Sık sorulan sorular", null]]} /><h1>Sık sorulan sorular</h1><FAQ /></div>;
}

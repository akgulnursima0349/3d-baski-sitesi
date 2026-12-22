import Link from "next/link";
import { formatTL } from "@baski/core/money";
import { artSvg, tint } from "./art";
import { ProductPhoto } from "./ProductPhoto";

export function Art({ kind, color, label }: { kind: string; color: string; label?: string }) {
  return <span role={label ? "img" : undefined} aria-label={label} style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: artSvg(kind, color) }} />;
}

export function Price({ kurus }: { kurus: number }) {
  return <>{formatTL(kurus)}</>;
}

export interface CardProduct { slug: string; name: string; priceKurus: number; material: string; leadTimeDays: number; art: string; color: string }

export function ProductCard({ p }: { p: CardProduct }) {
  return (
    <Link className="prod" href={`/urun/${p.slug}`}>
      <div className="pic" style={{ background: tint(p.color) }}><Art kind={p.art} color={p.color} /><ProductPhoto slug={p.slug} alt={p.name} /><span className="tagm">{materialName(p.material)}</span></div>
      <div className="info">
        <div className="nm">{p.name}</div>
        <div className="mt">{p.leadTimeDays} iş gününde kargoda</div>
        <div className="pr"><Price kurus={p.priceKurus} /></div>
      </div>
    </Link>
  );
}

export const materialName = (m: string) => (m === "PA_CF" ? "PA-CF" : m);

export function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav className="crumbs" aria-label="Sayfa yolu">
      {items.map(([label, href], i) => (
        <span key={i}>{i > 0 && " / "}{href ? <Link href={href}>{label}</Link> : label}</span>
      ))}
    </nav>
  );
}

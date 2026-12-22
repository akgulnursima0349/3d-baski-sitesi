"use client";

import { useEffect, useRef, useState } from "react";

/**
 * public/img/urun-<slug>.jpg varsa ürün kartındaki çizimin üstüne gelir.
 * Görsel yoksa ya da yüklenemezse hiçbir şey göstermez, çizim kalır.
 */
export function ProductPhoto({ slug, alt }: { slug: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  const shown = (img: HTMLImageElement | null) => img?.parentElement?.classList.add("has");
  useEffect(() => {
    const img = ref.current;
    if (img?.complete) img.naturalWidth > 0 ? shown(img) : setMissing(true);
  }, []);
  if (missing) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} className="pimg" src={`/img/urun-${slug}.jpg`} alt={alt} loading="lazy" onLoad={(e) => shown(e.currentTarget)} onError={() => setMissing(true)} />;
}

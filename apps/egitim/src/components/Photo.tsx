"use client";

import { useEffect, useRef, useState } from "react";

/**
 * public/img altındaki bir fotoğrafı gösterir. Fotoğraf yoksa ya da yüklenemezse
 * yerine verilen çizim kalır; çizim verilmemişse hiçbir şey gösterilmez.
 * Çizimsiz (gizli başlayan) yerlerde görsel hemen yüklenir, çünkü gizli bir
 * öğedeki tembel yükleme hiç başlamaz.
 */
export function Photo({ src, alt, className, children }: { src: string; alt: string; className?: string; children?: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img?.complete) setState(img.naturalWidth > 0 ? "ok" : "missing");
  }, []);
  if (state === "missing" && !children) return null;
  return (
    <div className={`ph${state === "ok" ? " has" : ""}${children ? "" : " opt"}${className ? ` ${className}` : ""}`}>
      {children}
      {state !== "missing" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={src} alt={alt} loading={children ? "lazy" : undefined} onLoad={() => setState("ok")} onError={() => setState("missing")} />
      )}
    </div>
  );
}

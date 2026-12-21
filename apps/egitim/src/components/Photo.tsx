"use client";

import { useState } from "react";

/**
 * public/img altındaki bir fotoğrafı gösterir. Fotoğraf yoksa ya da yüklenemezse
 * yerine verilen çizim kalır; çizim verilmemişse hiçbir şey gösterilmez.
 */
export function Photo({ src, alt, className, children }: { src: string; alt: string; className?: string; children?: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  if (state === "missing" && !children) return null;
  return (
    <div className={`ph${state === "ok" ? " has" : ""}${children ? "" : " opt"}${className ? ` ${className}` : ""}`}>
      {children}
      {state !== "missing" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" onLoad={() => setState("ok")} onError={() => setState("missing")} />
      )}
    </div>
  );
}

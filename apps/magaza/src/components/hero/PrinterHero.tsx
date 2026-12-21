"use client";

import { useEffect, useRef, useState } from "react";
import type { PrintProgress } from "./printerScene";
import { HeroFallback } from "./HeroFallback";

/** Girişteki 3B yazıcı. WebGL yoksa ya da yüklenemezse çizim gösterilir. */
export function PrinterHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<PrintProgress>({ layer: 0, total: 56, pct: 0, phase: "start" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let hero: { dispose(): void } | null = null;
    let last = -1;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./printerScene")
      .then(({ createPrinterHero }) => {
        if (disposed) return;
        hero = createPrinterHero(canvas, {
          reducedMotion,
          onProgress: (p) => {
            // Durum çubuğunu yalnız katman değişince güncelle.
            const key = p.layer * 10 + (p.phase === "done" ? 1 : 0);
            if (key === last && p.phase === "print") return;
            last = key;
            setProgress(p);
          }
        });
        requestAnimationFrame(() => setReady(true));
      })
      .catch(() => setReady(false));
    return () => {
      disposed = true;
      hero?.dispose();
    };
  }, []);

  return (
    <div className={`stage${ready ? " ready" : ""}`}>
      <div className="fallback"><HeroFallback /></div>
      <canvas ref={canvasRef} role="img" aria-label="Atölyemizdeki iki nozullu 3D yazıcının, iki renkli bir saksıyı katman katman bastığı animasyon" />
      <div className="drag" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" /></svg>
        Sürükleyip çevir
      </div>
      <div className="sim">
        <div className="t"><span className="dot" />Baskı simülasyonu</div>
        <div className="s">Geometrik saksı · iki renk</div>
        <div className="bar2"><i style={{ width: `${(progress.pct * 100).toFixed(1)}%` }} /></div>
        <div className="row"><span>Katman</span><b>{progress.layer} / {progress.total}</b></div>
      </div>
    </div>
  );
}

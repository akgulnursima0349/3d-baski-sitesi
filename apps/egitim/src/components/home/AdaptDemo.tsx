"use client";

import { useState } from "react";
import { ADAPT_MODES, adaptArtSvg } from "./illustrations";

/** Aynı şekil eşleştirme tahtasının uyarlanmış hallerini sekmelerle gösterir. */
export function AdaptDemo() {
  const [mode, setMode] = useState(0);
  const current = ADAPT_MODES[mode] ?? ADAPT_MODES[0]!;
  return (
    <>
      <div>
        <span className="eyebrow">Özel eğitim katmanı</span>
        <h2 style={{ marginTop: 10 }}>Aynı tema, çocuğuna uyan biçimde</h2>
        <p>Tanı sormuyoruz. Sen çocuğunun hangi materyalle daha rahat çalıştığını seçiyorsun; aynı şekil eşleştirme tahtasını daha büyük, dokulu, sade ya da tutma kulplu basıyoruz.</p>
        <div className="tabs" role="tablist" aria-label="Uyarlama örnekleri">
          {ADAPT_MODES.map(([name], i) => (
            <button key={name} type="button" role="tab" aria-selected={i === mode} aria-controls="adapt-panel" onClick={() => setMode(i)}>{name}</button>
          ))}
        </div>
        <p><a href="/ozel-egitim">Özel eğitim katmanının ayrıntıları →</a></p>
      </div>
      <div className="vis" id="adapt-panel" role="tabpanel">
        <div role="img" aria-label={`${current[0]} uyarlaması`} dangerouslySetInnerHTML={{ __html: adaptArtSvg(mode) }} />
        <div className="cap">{current[1]}</div>
      </div>
    </>
  );
}

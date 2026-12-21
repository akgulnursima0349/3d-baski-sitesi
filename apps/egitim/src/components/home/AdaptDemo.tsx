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
        <span className="eyebrow">Özel eğitim alan çocuklar için</span>
        <h2 style={{ marginTop: 10 }}>Parçaları çocuğuna göre değiştirebiliyoruz</h2>
        <p>3D yazıcıyla bastığımız için aynı oyunu farklı biçimlerde üretebiliyoruz. Çocuğun büyük parçayla, dokunarak ya da az renkle daha rahat çalışıyorsa bunu seçmen yeterli. Tanı ya da rapor istemiyoruz.</p>
        <p className="hint" style={{ margin: 0 }}>Aşağıdaki düğmelere basarak aynı şekil tahtasının farklı hallerini gör.</p>
        <div className="tabs" role="tablist" aria-label="Uyarlama örnekleri">
          {ADAPT_MODES.map(([name], i) => (
            <button key={name} type="button" role="tab" aria-selected={i === mode} aria-controls="adapt-panel" onClick={() => setMode(i)}>{name}</button>
          ))}
        </div>
        <p style={{ marginTop: 4 }}><a href="/ozel-egitim">Ayrıntılı bilgi →</a></p>
      </div>
      <div className="vis" id="adapt-panel" role="tabpanel">
        <div role="img" aria-label={`${current[0]} uyarlaması`} dangerouslySetInnerHTML={{ __html: adaptArtSvg(mode) }} />
        <div className="cap">{current[1]}</div>
      </div>
    </>
  );
}

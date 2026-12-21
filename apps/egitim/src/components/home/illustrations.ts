/**
 * Eğitim sitesinin çizimleri. İçerikleri sabittir (kullanıcı verisi içermez), bu yüzden
 * SVG metni olarak üretilip doğrudan sayfaya basılır.
 */

export function boxArtSvg(): string {
  const lines = (id: string) => `<pattern id="${id}" width="6" height="3" patternUnits="userSpaceOnUse"><rect width="6" height="1" fill="#ffffff" opacity=".18"/></pattern>`;
  const tile = (cls: string, x: number, y: number, rot: number, w: number, col: string, dark: string, label: string, fs: number) => `<g class="${cls}"><g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${-w / 2}" y="${-w / 2 + 8}" width="${w}" height="${w}" rx="${w * 0.2}" fill="${dark}"/>
    <rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="${w * 0.2}" fill="${col}"/>
    <rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="${w * 0.2}" fill="url(#ln)"/>
    <text x="0" y="${fs * 0.36}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="${fs}" fill="${dark}" opacity=".55" transform="translate(0 4)">${label}</text>
    <text x="0" y="${fs * 0.36}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="${fs}" fill="#fffaf3">${label}</text></g></g>`;
  const star = (cx: number, cy: number, r: number) => { let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.48 : r; d += (k ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1); } return d + "z"; };
  return `<svg viewBox="0 0 600 552" role="img" aria-label="Açık bir kutudan çıkan, 3D yazıcıyla basılmış harf, sayı, yapboz ve hayvan parçaları">
  <defs>${lines("ln")}
    <linearGradient id="kf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecc196"/><stop offset="1" stop-color="#d9a06d"/></linearGradient>
    <linearGradient id="kr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfae7f"/><stop offset="1" stop-color="#c98c57"/></linearGradient>
    <linearGradient id="kin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86f42"/><stop offset="1" stop-color="#c58a58"/></linearGradient>
    <radialGradient id="gs" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8a5a32" stop-opacity=".28"/><stop offset="1" stop-color="#8a5a32" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="470" cy="110" r="70" fill="#fde4d3"/><circle cx="96" cy="190" r="44" fill="#e1f1eb"/><circle cx="530" cy="380" r="26" fill="#efeafd"/>
  <g fill="#f2b84b"><circle cx="120" cy="90" r="5"/><circle cx="545" cy="235" r="4"/><circle cx="70" cy="330" r="4"/></g>
  <ellipse cx="310" cy="505" rx="230" ry="30" fill="url(#gs)"/>
  <!-- arka kapaklar -->
  <path d="M150 300l140-40 34-58-140 40z" fill="#e6b688"/>
  <path d="M290 260l180 40 50-58-182-38z" fill="#dcaa7a"/>
  <!-- kutunun içi -->
  <path d="M150 300l140-40 180 40-140 44z" fill="url(#kin)"/>
  <!-- içinden çıkan parçalar -->
  <g class="fl3"><g transform="translate(290 118) rotate(-6)">
    <path d="M-48 -34h30a14 14 0 1 1 28 0h30v30a14 14 0 1 0 0 28v30h-88z" fill="#5b4bb7" transform="translate(0 8)"/>
    <path d="M-48 -34h30a14 14 0 1 1 28 0h30v30a14 14 0 1 0 0 28v30h-88z" fill="#9a8ae0"/>
    <path d="M-48 -34h30a14 14 0 1 1 28 0h30v30a14 14 0 1 0 0 28v30h-88z" fill="url(#ln)"/></g></g>
  ${tile("fl1", 186, 176, -9, 100, "#d4574a", "#9c3226", "e", 72)}
  ${tile("fl2", 404, 170, 8, 92, "#3f8f7b", "#245d4f", "3", 64)}
  <g class="fl4"><g transform="translate(300 238)">
    <path d="${star(0, 8, 46)}" fill="#c98a14"/><path d="${star(0, 0, 46)}" fill="#f2b84b"/><path d="${star(0, 0, 46)}" fill="url(#ln)"/></g></g>
  <g class="fl2"><g transform="translate(420 262) rotate(4)">
    <ellipse cx="0" cy="8" rx="40" ry="26" fill="#b3561f"/><ellipse cx="0" cy="0" rx="40" ry="26" fill="#e98a5a"/><circle cx="36" cy="-14" r="18" fill="#e98a5a"/>
    <path d="M48 -10c12 4 14 18 6 26" stroke="#e98a5a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="40" cy="-18" r="3.4" fill="#3d332d"/>
    <ellipse cx="0" cy="0" rx="40" ry="26" fill="url(#ln)"/></g></g>
  <!-- ön yüzler -->
  <path d="M150 300l180 44v150l-180-46z" fill="url(#kf)"/>
  <path d="M330 344l140-44v146l-140 48z" fill="url(#kr)"/>
  <path d="M150 300l180 44 140-44" fill="none" stroke="#b97a46" stroke-width="2.5" stroke-linejoin="round"/>
  <!-- ön kapaklar -->
  <path d="M150 300l180 44-32 46-184-48z" fill="#f0c9a0"/>
  <path d="M330 344l140-44 40 38-142 50z" fill="#e3b384"/>
  <!-- etiket -->
  <g transform="translate(196 410) rotate(13)"><rect width="96" height="40" rx="10" fill="#fffaf3"/><text x="48" y="26" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#b5531f">1. kutu</text></g>
  <!-- etkinlik kartı -->
  <g transform="translate(470 392) rotate(-8)"><rect x="0" y="0" width="104" height="80" rx="10" fill="#fffdf8" stroke="#f0e2d2" stroke-width="2"/><rect x="12" y="12" width="26" height="26" rx="7" fill="#fde4d3"/><path d="M46 18h44M46 30h30M12 52h78M12 64h56" stroke="#e4d1bd" stroke-width="5" stroke-linecap="round"/></g>
  </svg>`;
}

const AGE_ART: Record<string, (c: string) => string> = {
  "3-yas": (c: string) => `<g><ellipse cx="60" cy="44" rx="34" ry="24" fill="${c}"/><circle cx="92" cy="30" r="16" fill="${c}"/><path d="M104 34c10 4 12 16 6 22" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="34" y="60" width="12" height="20" rx="5" fill="${c}"/><rect x="70" y="60" width="12" height="20" rx="5" fill="${c}"/><circle cx="96" cy="26" r="3" fill="#2a2420"/></g>`,
  "4-yas": (c: string) => `<g><rect x="18" y="34" width="96" height="30" rx="10" fill="${c}"/><path d="M38 34l12-16h32l14 16z" fill="${c}"/><path d="M53 22h12v12H46zM70 22h10l10 12H70z" fill="#ffffffaa"/><circle cx="42" cy="66" r="12" fill="#3d332d"/><circle cx="92" cy="66" r="12" fill="#3d332d"/><circle cx="42" cy="66" r="5" fill="#fff"/><circle cx="92" cy="66" r="5" fill="#fff"/></g>`,
  "5-yas": (c: string) => `<g><rect x="16" y="10" width="100" height="70" rx="10" fill="none" stroke="${c}" stroke-width="6"/>${[0, 1, 2].map((r: number) => `<path d="M20 ${28 + r * 20}h92" stroke="#c9b6a3" stroke-width="2"/>${[0, 1, 2, 3, 4].map((k: number) => `<circle cx="${30 + k * 12 + (r === 1 ? 24 : r === 2 ? 12 : 0)}" cy="${28 + r * 20}" r="6" fill="${c}"/>`).join("")}`).join("")}</g>`,
  "1-sinif": (c: string) => `<g><g transform="rotate(-8 40 46)"><rect x="12" y="18" width="52" height="52" rx="10" fill="${c}"/><text x="38" y="57" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="36" fill="#fff">e</text></g><g transform="rotate(7 92 44)"><rect x="66" y="16" width="50" height="50" rx="10" fill="#f2b84b"/><text x="91" y="54" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="34" fill="#fff">l</text></g></g>`
};
/** Yaş kartının üstündeki küçük çizim. Bilinmeyen yaş grubunda boş döner. */
export function ageArtSvg(slug: string, color: string): string {
  const c = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#b5531f";
  const art = AGE_ART[slug];
  return art ? `<svg viewBox="0 0 132 90" aria-hidden="true">${art(c)}</svg>` : "";
}

export const ADAPT_MODES: [string, string][] = [
  ["Standart", "Altı şekilli, renkli eşleştirme tahtası. Çocuk her şekli kendi yuvasına yerleştirir."],
  ["Büyük parça", "Aynı oyun üç büyük parçayla: tutması ve yerleştirmesi daha kolay."],
  ["Dokulu yüzey", "Her şeklin üstünde farklı bir doku var; çocuk parmağıyla dokunarak ayırt eder."],
  ["Sade renkler", "Tek renk ve desensiz tahta; kalabalık görüntüden yorulan çocuklar için."],
  ["Tutma kulplu", "Her parçada kolay tutulan bir kulp var, yuvalar daha geniş."]
]

export function adaptArtSvg(mode: number): string {
  const shapes: ((x: number, y: number, r: number) => string)[] = [
    (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}"/>`,
    (x: number, y: number, r: number) => `<rect x="${x - r * 0.9}" y="${y - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="${r * 0.2}"/>`,
    (x: number, y: number, r: number) => `<path d="M${x} ${y - r}L${x + r * 1.05} ${y + r * 0.8}H${x - r * 1.05}z"/>`,
    (x: number, y: number, r: number) => { let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.48 : r; d += (k ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}z"/>`; },
    (x: number, y: number, r: number) => `<path d="M${x} ${y + r * 0.85}C${x - r * 1.5} ${y - r * 0.1} ${x - r * 0.6} ${y - r * 1.25} ${x} ${y - r * 0.4}C${x + r * 0.6} ${y - r * 1.25} ${x + r * 1.5} ${y - r * 0.1} ${x} ${y + r * 0.85}z"/>`,
    (x: number, y: number, r: number) => { let d = ""; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; d += (k ? "L" : "M") + (x + Math.cos(a) * r).toFixed(1) + " " + (y + Math.sin(a) * r).toFixed(1); } return `<path d="${d}z"/>`; }
  ];
  const cols = ["#d4574a", "#3f8f7b", "#f2b84b", "#7a6bd6", "#e98a5a", "#5b9bd5"];
  const pats = ["pd", "ps", "pw", "pg", "pd", "ps"];
  const defs = `<defs><pattern id="pd" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.9" fill="#ffffff"/></pattern><pattern id="ps" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="8" fill="#ffffff"/></pattern><pattern id="pw" width="14" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5q3.5-4 7 0t7 0" stroke="#ffffff" stroke-width="1.8" fill="none"/></pattern><pattern id="pg" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0h7v7" stroke="#ffffff" stroke-width="1.4" fill="none"/></pattern></defs>`;
  const plain = mode === 3;
  let out = `<rect x="10" y="14" width="380" height="250" rx="30" fill="${plain ? "#e9e4dc" : "#ebd3ba"}"/><rect x="10" y="10" width="380" height="250" rx="30" fill="${plain ? "#f4f1ec" : "#f8ead9"}"/>`;
  const piece = (k: number, x: number, y: number, r: number, c: string) => `<g fill="#00000022" transform="translate(-2 2)">${shapes[k]!(x, y, r)}</g><g fill="${c}">${shapes[k]!(x, y, r)}</g>`;
  const well = (k: number, x: number, y: number, r: number) => `<g fill="${plain ? "#dcd6cc" : "#e2c6a8"}">${shapes[k]!(x, y, r)}</g>`;
  if (mode === 1) {
    ([[0, 92, 140, 60], [1, 212, 140, 56], [2, 322, 150, 56]] as const).forEach(([k, x, y, r], i) => {
      out += well(k, x, y, r + 4);
      if (i !== 1) out += piece(k, x - 4, y - 8, r, cols[k]!);
    });
  } else {
    const pos: [number, number][] = [[80, 90], [200, 90], [320, 90], [80, 192], [200, 192], [320, 192]];
    pos.forEach(([x, y], k) => {
      const r = mode === 4 ? 33 : 36;
      out += well(k, x, y, r + (mode === 4 ? 7 : 3));
      if (k !== 4) {
        const c = plain ? "#8fa39b" : cols[k]!;
        out += piece(k, x - 4, y - 7, r, c);
        if (mode === 2) out += `<g fill="url(#${pats[k]!})" opacity=".55" transform="translate(-4 -7)">${shapes[k]!(x, y, r)}</g>`;
        if (mode === 4) out += `<rect x="${x - 10}" y="${y - 37}" width="12" height="22" rx="6" fill="#3d332d"/><circle cx="${x - 4}" cy="${y - 38}" r="10" fill="#3d332d"/><circle cx="${x - 7}" cy="${y - 41}" r="3" fill="#ffffff55"/>`;
      }
    });
    if (!plain && mode !== 4) out += `<g transform="translate(358 44) rotate(16)"><g fill="#00000022" transform="translate(-2 2)">${shapes[4]!(0, 0, 22)}</g><g fill="${cols[4]}">${shapes[4]!(0, 0, 22)}</g></g>`;
  }
  return `<svg viewBox="0 0 400 272">${defs}${out}</svg>`;
}

/** Örnek kutunun içindekiler çizimi (fotoğraf gelene kadar). */
export function boxContentsSvg(): string {
  return `<svg viewBox="0 0 520 400" role="img" aria-label="Örnek kutunun içindekiler">
  <rect x="10" y="20" width="500" height="360" rx="34" fill="#f6e5d2"/>
  <g transform="translate(40 60)"><rect width="230" height="160" rx="18" fill="#e2c6a8"/>
    ${([[0, 0, "#e9a23b"], [1, 0, "#e98a5a"], [2, 0, "#e9a23b"], [0, 1, "#e98a5a"], [1, 1, "#e9a23b"], [2, 1, "#e98a5a"]] as const).map(([c, r, f]) => `<rect x="${12 + c * 70}" y="${12 + r * 70}" width="64" height="64" rx="10" fill="${f}"/>`).join("")}
    <ellipse cx="115" cy="84" rx="58" ry="36" fill="#00000022"/><circle cx="163" cy="58" r="21" fill="#00000022"/></g>
  <g transform="translate(290 50)"><rect width="190" height="190" rx="22" fill="#e2c6a8"/>
    <ellipse cx="60" cy="62" rx="36" ry="22" fill="#c9a98a"/><circle cx="92" cy="48" r="13" fill="#c9a98a"/>
    <path d="M120 140l24-44 24 44z" fill="#c9a98a"/><circle cx="56" cy="140" r="26" fill="#c9a98a"/>
    <g transform="translate(-6 -8)"><ellipse cx="60" cy="62" rx="36" ry="22" fill="#3f8f7b"/><circle cx="92" cy="48" r="13" fill="#3f8f7b"/></g></g>
  <g transform="translate(70 250) rotate(-4)"><rect width="200" height="110" rx="14" fill="#fffdf8" stroke="#f0e2d2" stroke-width="2"/><rect x="16" y="16" width="38" height="38" rx="10" fill="#fde4d3"/><path d="M68 26h110M68 42h80M16 74h160M16 90h120" stroke="#e4d1bd" stroke-width="7" stroke-linecap="round"/></g>
  <g transform="translate(320 270)"><ellipse cx="50" cy="40" rx="48" ry="30" fill="#b3561f"/><ellipse cx="50" cy="34" rx="48" ry="30" fill="#e98a5a"/><circle cx="94" cy="18" r="20" fill="#e98a5a"/><circle cx="98" cy="13" r="3.5" fill="#3d332d"/></g>
  </svg>`;
}

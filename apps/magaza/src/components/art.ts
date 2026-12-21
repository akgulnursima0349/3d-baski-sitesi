/**
 * Ürün fotoğrafları çekilene kadar kullanılan çizimler: gölgeli ve katman çizgili baskı görünümü.
 * İçerik sabittir; renk doğrulanır. Kimlikler tür ve renkten türetilir, sunucu ve tarayıcıda aynıdır.
 */
const safe = (color: string) => (/^#[0-9a-fA-F]{6}$/.test(color) ? color : "#5e636a");
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
export function mix(c: string, d: string, k: number): string {
  const a = rgb(c), b = rgb(d);
  return "#" + a.map((v, i) => Math.round(v + (b[i]! - v) * k).toString(16).padStart(2, "0")).join("");
}
/** Kart arka planı için ürün renginin çok açık tonu. */
export const tint = (color: string) => mix(safe(color), "#ffffff", 0.86);

function shapes(kind: string, F: string): string {
  switch (kind) {
    case "handle": return `<rect x="10" y="40" width="80" height="16" rx="8" fill="${F}"/><rect x="16" y="52" width="10" height="16" rx="3" fill="${F}"/><rect x="74" y="52" width="10" height="16" rx="3" fill="${F}"/>`;
    case "latch": return `<path d="M20 30h40l20 20-20 20H20z" fill="${F}"/><circle cx="34" cy="50" r="7" fill="#fffdf9"/><rect x="58" y="45" width="26" height="10" rx="3" fill="${F}"/>`;
    case "hook": return `<rect x="12" y="22" width="76" height="16" rx="5" fill="${F}"/>${[16, 40, 64].map((x: number) => `<path d="M${x} 38v26a10 10 0 0 0 20 0" stroke="${F}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}`;
    case "clip": return [0, 1, 2].map((i: number) => `<g transform="translate(${18 + i * 26} ${22 + (i % 2) * 10})"><rect x="0" y="0" width="16" height="8" rx="3" fill="${F}"/><path d="M4 8v34l4 6 4-6V8" fill="${F}"/><path d="M2 20l-3 8M14 20l3 8" stroke="${F}" stroke-width="3"/></g>`).join("");
    case "phone": return `<rect x="30" y="14" width="40" height="66" rx="7" fill="#d9dde3"/><rect x="34" y="20" width="32" height="52" rx="3" fill="#fafbfc"/><path d="M22 40h56v16H22z" fill="${F}"/><rect x="44" y="56" width="12" height="26" rx="3" fill="${F}"/>`;
    case "cup": return `<path d="M24 26h52l-6 58H30z" fill="${F}"/><rect x="20" y="20" width="60" height="10" rx="4" fill="${F}"/>`;
    case "tray": return `<rect x="10" y="26" width="48" height="48" rx="6" fill="${F}"/><rect x="62" y="26" width="28" height="22" rx="5" fill="${F}"/><rect x="62" y="52" width="28" height="22" rx="5" fill="${F}"/><rect x="16" y="32" width="36" height="36" rx="3" fill="#00000016"/><rect x="67" y="31" width="18" height="12" rx="2" fill="#00000012"/><rect x="67" y="57" width="18" height="12" rx="2" fill="#00000012"/>`;
    case "pegs": return `<rect x="10" y="16" width="80" height="68" rx="6" fill="#e6e1d8"/>${[0, 1, 2, 3, 4, 5].map((i: number) => `<circle cx="${20 + (i % 3) * 30}" cy="${24 + Math.floor(i / 3) * 52}" r="2" fill="#c9c2b5"/>`).join("")}${[0, 1, 2, 3].map((i: number) => `<path d="M${22 + i * 19} 30v24a6 6 0 0 0 12 0" stroke="${F}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join("")}`;
    case "name": return `<path d="M8 70l14-34h56l14 34z" fill="${F}"/><text x="50" y="62" font-family="Space Grotesk,Inter,sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="#fffdf9">AYŞE</text>`;
    case "pot": return `<path d="M50 44c-4-14 2-24 10-28-2 12-4 20-10 28zM50 44c0-12-8-20-16-22 2 10 8 18 16 22z" fill="#3a8f4a"/><path d="M22 44h56l-8 40H30z" fill="${F}"/><path d="M22 44l14 40M78 44L64 84M50 44v40" stroke="#00000020" stroke-width="2"/>`;
    case "rings": return `<circle cx="34" cy="46" r="18" fill="none" stroke="${F}" stroke-width="9"/><circle cx="70" cy="46" r="18" fill="none" stroke="${F}" stroke-width="9"/><rect x="22" y="68" width="60" height="12" rx="3" fill="${F}"/>`;
    case "cap": return `<circle cx="36" cy="50" r="22" fill="${F}"/><circle cx="36" cy="50" r="14" fill="#00000022"/><path d="M58 50h-4" stroke="${F}" stroke-width="6"/><circle cx="72" cy="50" r="16" fill="${F}"/>`;
    case "cradle": return `<rect x="10" y="66" width="80" height="10" rx="4" fill="${F}"/><path d="M18 66V44h14l4 10h28l4-10h14v22" fill="${F}"/><rect x="20" y="40" width="12" height="6" rx="2" fill="#2a2a2a"/><rect x="68" y="40" width="12" height="6" rx="2" fill="#2a2a2a"/>`;
    default: return `<rect x="20" y="20" width="60" height="60" rx="10" fill="${F}"/>`;
  }
}

export function artSvg(kind: string, color: string): string {
  const c = safe(color);
  const id = `art-${kind.replace(/[^a-z]/g, "")}-${c.slice(1)}`;
  const base = shapes(kind, `url(#${id}g)`);
  const lines = shapes(kind, `url(#${id}l)`).replace(/fill="#[0-9a-fA-F]{3,8}"/g, 'fill="none"').replace(/<text[^>]*>[^<]*<\/text>/g, "");
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
<linearGradient id="${id}g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${mix(c, "#ffffff", 0.28)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, "#000000", 0.28)}"/></linearGradient>
<pattern id="${id}l" width="4" height="1.6" patternUnits="userSpaceOnUse"><rect width="4" height=".55" fill="#ffffff" opacity=".22"/><rect y=".8" width="4" height=".35" fill="#000000" opacity=".1"/></pattern>
<radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="52" cy="90" rx="38" ry="5" fill="url(#${id}s)"/><g>${base}</g><g style="mix-blend-mode:soft-light">${lines}</g></svg>`;
}

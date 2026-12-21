/** Ürün fotoğrafları çekilene kadar kullanılan sade çizimler. İçerik sabittir; renk doğrulanır. */
export function artSvg(kind: string, color: string): string {
  const c = /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : "#5b6470";
  const s = (inner: string) => `<svg viewBox="0 0 100 100" role="img" aria-hidden="true">${inner}</svg>`;
  const L = "#ffffff55";
  switch (kind) {
    case "handle": return s(`<rect x="10" y="40" width="80" height="16" rx="8" fill="${c}"/><rect x="16" y="52" width="10" height="16" rx="3" fill="${c}"/><rect x="74" y="52" width="10" height="16" rx="3" fill="${c}"/><rect x="18" y="43" width="60" height="4" rx="2" fill="${L}"/>`);
    case "latch": return s(`<path d="M20 30h40l20 20-20 20H20z" fill="${c}"/><circle cx="34" cy="50" r="7" fill="#fff"/><rect x="58" y="45" width="26" height="10" rx="3" fill="${c}"/>`);
    case "hook": return s(`<rect x="12" y="22" width="76" height="16" rx="5" fill="${c}"/>${[26, 50, 74].map((x: number) => `<path d="M${x} 38v26a10 10 0 0 0 20 0" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" transform="translate(-10 0)"/>`).join("")}`);
    case "clip": return s(`${[0, 1, 2].map((i: number) => `<g transform="translate(${18 + i * 26} ${22 + (i % 2) * 10})"><rect x="0" y="0" width="16" height="8" rx="3" fill="${c}"/><path d="M4 8v34l4 6 4-6V8" fill="${c}"/><path d="M2 20l-3 8M14 20l3 8" stroke="${c}" stroke-width="3"/></g>`).join("")}`);
    case "phone": return s(`<rect x="30" y="14" width="40" height="66" rx="7" fill="#d9dee5"/><rect x="34" y="20" width="32" height="52" rx="3" fill="#fff"/><path d="M22 40h56v16H22z" fill="${c}"/><rect x="44" y="56" width="12" height="26" rx="3" fill="${c}"/>`);
    case "cup": return s(`<path d="M24 26h52l-6 58H30z" fill="${c}"/><rect x="20" y="20" width="60" height="10" rx="4" fill="${c}"/><path d="M34 34h6l-3 44h-5z" fill="${L}"/>`);
    case "tray": return s(`<rect x="10" y="26" width="48" height="48" rx="6" fill="${c}"/><rect x="62" y="26" width="28" height="22" rx="5" fill="${c}" opacity=".8"/><rect x="62" y="52" width="28" height="22" rx="5" fill="${c}" opacity=".6"/><rect x="16" y="32" width="36" height="36" rx="3" fill="#00000018"/>`);
    case "pegs": return s(`<rect x="10" y="16" width="80" height="68" rx="6" fill="#e7ebf0"/>${[0, 1, 2, 3].map((i: number) => `<path d="M${22 + i * 19} 30v24a6 6 0 0 0 12 0" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join("")}`);
    case "name": return s(`<path d="M8 70l14-34h56l14 34z" fill="${c}"/><text x="50" y="62" font-family="Inter,sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">AYŞE</text>`);
    case "pot": return s(`<path d="M22 44h56l-8 40H30z" fill="${c}"/><path d="M22 44l14 40M78 44L64 84M50 44v40" stroke="#00000022" stroke-width="2"/><path d="M50 44c-4-14 2-24 10-28-2 12-4 20-10 28zM50 44c0-12-8-20-16-22 2 10 8 18 16 22z" fill="#3a8f4a"/>`);
    case "rings": return s(`<circle cx="34" cy="46" r="18" fill="none" stroke="${c}" stroke-width="9"/><circle cx="70" cy="46" r="18" fill="none" stroke="${c}" stroke-width="9"/><rect x="22" y="68" width="60" height="12" rx="3" fill="${c}"/>`);
    case "cap": return s(`<circle cx="36" cy="50" r="22" fill="${c}"/><circle cx="36" cy="50" r="14" fill="#00000025"/><circle cx="72" cy="50" r="16" fill="${c}" opacity=".85"/><path d="M58 50h-4" stroke="${c}" stroke-width="6"/>`);
    case "cradle": return s(`<rect x="10" y="66" width="80" height="10" rx="4" fill="${c}"/><path d="M18 66V44h14l4 10h28l4-10h14v22" fill="${c}" opacity=".85"/><rect x="20" y="40" width="12" height="6" rx="2" fill="#2a2a2a"/><rect x="68" y="40" width="12" height="6" rx="2" fill="#2a2a2a"/>`);
    default: return s(`<rect x="20" y="20" width="60" height="60" rx="10" fill="${c}"/>`);
  }
}

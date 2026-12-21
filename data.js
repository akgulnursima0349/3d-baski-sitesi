// Önizleme verisi. Fiyatlar kuruş cinsinden, KDV dahil. Ürünler örnektir.
window.SITE = {
  brand: "Baskı Atölyesi",
  city: "Sivas",
  minOrder: 15000,
  shipping: 7500,
  freeShippingFrom: 75000,
  whatsapp: "05XX XXX XX XX"
};

window.CATS = [
  { slug: "ev", name: "Ev ve mutfak", desc: "Kırılan kulp, askı, tutucu ve yedek parçalar." },
  { slug: "arac-ici", name: "Araç içi", desc: "Trim klipsi, kapak ve tutucular. Sıcak araç içi için PETG ve ASA ile basılır." },
  { slug: "duzenleyici", name: "Düzenleyiciler", desc: "Çekmece, masa ve alet düzenleyicileri." },
  { slug: "hediye", name: "Hediye ve dekor", desc: "İsimlik, saksı ve figürler." },
  { slug: "av-atis", name: "Av ve atış aksesuarları", desc: "Dürbün aparatı, tutucu ve bakım ürünleri. Silah veya silah parçası değildir.", gated: true }
];

window.PRODUCTS = [
  { slug: "dolap-kulpu", cat: "ev", name: "Mutfak dolabı kulpu (2'li)", price: 18000, mat: "PETG", days: 3, art: "handle", color: "#3d7be0",
    desc: "Kırılan ya da eksik dolap kulplarının yerine. Standart 96 mm vida aralığı, vidaları pakette.", size: "112 × 22 × 28 mm", featured: true },
  { slug: "camasir-makinesi-kapak-mandali", cat: "ev", name: "Çamaşır makinesi kapak mandalı", price: 22000, mat: "PETG", days: 3, art: "latch", color: "#5b6470",
    desc: "Kırılan kapak mandalı için yedek. Siparişte makinenizin marka ve modelini yazın; ölçüyü teyit edip basıyoruz.", size: "Modele göre", custom: true },
  { slug: "duvar-askisi", cat: "ev", name: "Duvar askısı, 3'lü", price: 15000, mat: "PLA", days: 2, art: "hook", color: "#12b886",
    desc: "Anahtar, havlu ve çanta için sade duvar askısı. Vida ve dübel pakette.", size: "60 × 40 × 35 mm" },
  { slug: "trim-klipsi", cat: "arac-ici", name: "Kapı döşeme klipsi (10'lu)", price: 15000, mat: "PETG", days: 2, art: "clip", color: "#1b1f24",
    desc: "Kapı ve bagaj döşemeleri için yaygın klips tipi. Aracınızın modelini yazın, uygun ölçüyü gönderelim.", size: "Ø 8 mm gövde", featured: true },
  { slug: "telefon-tutucu", cat: "arac-ici", name: "Havalandırma telefon tutucu", price: 32000, mat: "ASA", days: 3, art: "phone", color: "#2a2f36",
    desc: "Havalandırma ızgarasına takılır, 6,7 inçe kadar telefonları tutar. Güneşe dayanıklı ASA.", size: "90 × 70 × 45 mm", featured: true },
  { slug: "bardak-tutucu", cat: "arac-ici", name: "Bardak tutucu adaptörü", price: 26000, mat: "PETG", days: 3, art: "cup", color: "#3d4651",
    desc: "Geniş termos ve şişeleri araç bardaklığına oturtan adaptör.", size: "Ø 72–95 mm" },
  { slug: "cekmece-duzenleyici", cat: "duzenleyici", name: "Çekmece düzenleyici seti", price: 38000, mat: "PLA", days: 4, art: "tray", color: "#f0a43a",
    desc: "Birbirine geçen 6 parça. Çatal-bıçak, kalem ya da küçük alet için.", size: "Parça başı 80–160 mm", featured: true },
  { slug: "alet-askisi", cat: "duzenleyici", name: "Atölye alet askısı", price: 29000, mat: "PETG", days: 3, art: "pegs", color: "#1f6feb",
    desc: "Delikli pano için tornavida, pense ve anahtar askısı seti.", size: "8 parça" },
  { slug: "isimlik", cat: "hediye", name: "Kişiye özel masa isimliği", price: 24000, mat: "PLA", days: 4, art: "name", color: "#7a5af8",
    desc: "İstediğiniz yazı ve renkte iki renkli isimlik.", size: "180 × 45 × 40 mm", custom: true },
  { slug: "geometrik-saksi", cat: "hediye", name: "Geometrik saksı", price: 21000, mat: "PLA", days: 3, art: "pot", color: "#12b886",
    desc: "Sukulent ve kaktüsler için drenaj delikli saksı.", size: "Ø 90 mm", featured: true },
  { slug: "durbun-halka-adaptoru", cat: "av-atis", name: "Dürbün halka adaptörü", price: 45000, mat: "PA-CF", days: 5, art: "rings", color: "#3a3f2f",
    desc: "Dürbünün montaj halkasına oturan ara parça. Karbon takviyeli naylon. Atıştan önce montajı kontrol edin.", size: "25,4 / 30 mm", loadBearing: true },
  { slug: "lens-kapagi", cat: "av-atis", name: "Dürbün lens kapağı (çift)", price: 19000, mat: "TPU", days: 3, art: "cap", color: "#4a5a3c",
    desc: "Esnek TPU ile basılan ön ve arka lens kapağı. Çapınızı siparişte yazın.", size: "38–56 mm" },
  { slug: "temizlik-sehpasi", cat: "av-atis", name: "Bakım ve temizlik sehpası", price: 52000, mat: "PETG", days: 5, art: "cradle", color: "#6b5a3a",
    desc: "Bakım sırasında tüfeği sabit tutan katlanır sehpa. Kaymaz TPU pedli.", size: "320 × 90 × 140 mm" }
];

// Ürün çizimleri (fotoğraflar gelene kadar): gölgeli, katman çizgili baskı görünümü.
(function () {
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (c, d, k) => { const a = hex(c), b = hex(d); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  let uid = 0;
  window.TINT = (c) => mix(c, "#ffffff", 0.86);
  const shapes = (kind, F, c) => {
    switch (kind) {
      case "handle": return `<rect x="10" y="40" width="80" height="16" rx="8" fill="${F}"/><rect x="16" y="52" width="10" height="16" rx="3" fill="${F}"/><rect x="74" y="52" width="10" height="16" rx="3" fill="${F}"/>`;
      case "latch": return `<path d="M20 30h40l20 20-20 20H20z" fill="${F}"/><circle cx="34" cy="50" r="7" fill="#fffdf9"/><rect x="58" y="45" width="26" height="10" rx="3" fill="${F}"/>`;
      case "hook": return `<rect x="12" y="22" width="76" height="16" rx="5" fill="${F}"/>${[16, 40, 64].map((x) => `<path d="M${x} 38v26a10 10 0 0 0 20 0" stroke="${F}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}`;
      case "clip": return [0, 1, 2].map((i) => `<g transform="translate(${18 + i * 26} ${22 + (i % 2) * 10})"><rect x="0" y="0" width="16" height="8" rx="3" fill="${F}"/><path d="M4 8v34l4 6 4-6V8" fill="${F}"/><path d="M2 20l-3 8M14 20l3 8" stroke="${F}" stroke-width="3"/></g>`).join("");
      case "phone": return `<rect x="30" y="14" width="40" height="66" rx="7" fill="#d9dde3"/><rect x="34" y="20" width="32" height="52" rx="3" fill="#fafbfc"/><path d="M22 40h56v16H22z" fill="${F}"/><rect x="44" y="56" width="12" height="26" rx="3" fill="${F}"/>`;
      case "cup": return `<path d="M24 26h52l-6 58H30z" fill="${F}"/><rect x="20" y="20" width="60" height="10" rx="4" fill="${F}"/>`;
      case "tray": return `<rect x="10" y="26" width="48" height="48" rx="6" fill="${F}"/><rect x="62" y="26" width="28" height="22" rx="5" fill="${F}"/><rect x="62" y="52" width="28" height="22" rx="5" fill="${F}"/><rect x="16" y="32" width="36" height="36" rx="3" fill="#00000016"/><rect x="67" y="31" width="18" height="12" rx="2" fill="#00000012"/><rect x="67" y="57" width="18" height="12" rx="2" fill="#00000012"/>`;
      case "pegs": return `<rect x="10" y="16" width="80" height="68" rx="6" fill="#e6e1d8"/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${20 + (i % 3) * 30}" cy="${24 + Math.floor(i / 3) * 52}" r="2" fill="#c9c2b5"/>`).join("")}${[0, 1, 2, 3].map((i) => `<path d="M${22 + i * 19} 30v24a6 6 0 0 0 12 0" stroke="${F}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join("")}`;
      case "name": return `<path d="M8 70l14-34h56l14 34z" fill="${F}"/><text x="50" y="62" font-family="Space Grotesk,Inter,sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="#fffdf9">AYŞE</text>`;
      case "pot": return `<path d="M50 44c-4-14 2-24 10-28-2 12-4 20-10 28zM50 44c0-12-8-20-16-22 2 10 8 18 16 22z" fill="#3a8f4a"/><path d="M22 44h56l-8 40H30z" fill="${F}"/><path d="M22 44l14 40M78 44L64 84M50 44v40" stroke="#00000020" stroke-width="2"/>`;
      case "rings": return `<circle cx="34" cy="46" r="18" fill="none" stroke="${F}" stroke-width="9"/><circle cx="70" cy="46" r="18" fill="none" stroke="${F}" stroke-width="9"/><rect x="22" y="68" width="60" height="12" rx="3" fill="${F}"/>`;
      case "cap": return `<circle cx="36" cy="50" r="22" fill="${F}"/><circle cx="36" cy="50" r="14" fill="#00000022"/><path d="M58 50h-4" stroke="${F}" stroke-width="6"/><circle cx="72" cy="50" r="16" fill="${F}"/>`;
      case "cradle": return `<rect x="10" y="66" width="80" height="10" rx="4" fill="${F}"/><path d="M18 66V44h14l4 10h28l4-10h14v22" fill="${F}"/><rect x="20" y="40" width="12" height="6" rx="2" fill="#2a2a2a"/><rect x="68" y="40" width="12" height="6" rx="2" fill="#2a2a2a"/>`;
      default: return `<rect x="20" y="20" width="60" height="60" rx="10" fill="${F}"/>`;
    }
  };
  window.ART = function (kind, c) {
    const id = "a" + (++uid);
    const g = `url(#${id}g)`, L = `url(#${id}l)`;
    const base = shapes(kind, g, c);
    // Katman çizgileri: aynı biçimler, yalnız ana renkli kısımlar.
    const lines = shapes(kind, L, c).replace(/fill="#[0-9a-fA-F]{3,8}"/g, 'fill="none"').replace(/<text[^>]*>[^<]*<\/text>/g, "");
    return `<svg viewBox="0 0 100 100" role="img" aria-hidden="true"><defs>
<linearGradient id="${id}g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${mix(c, "#ffffff", 0.28)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, "#000000", 0.28)}"/></linearGradient>
<pattern id="${id}l" width="4" height="1.6" patternUnits="userSpaceOnUse"><rect width="4" height=".55" fill="#ffffff" opacity=".22"/><rect y=".8" width="4" height=".35" fill="#000000" opacity=".1"/></pattern>
<radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="52" cy="90" rx="38" ry="5" fill="url(#${id}s)"/>
<g>${base}</g><g style="mix-blend-mode:soft-light">${lines}</g></svg>`;
  };
})();

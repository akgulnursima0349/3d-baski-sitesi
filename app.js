{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tl = (k) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: k % 100 ? 2 : 0 }).format(k / 100);
const KEY = "baski-atolyesi-onizleme-v1";

/* ---------- durum ---------- */
const blank = () => ({ cart: [], orders: [], quotes: [], seq: { o: 0, q: 0 }, drafts: {} });
let S = blank();
const load = (d) => {
  if (d && d.cart) { S = Object.assign(blank(), d); return; }
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) {}
};
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  updateBadge();
};
const nextNo = (t) => {
  S.seq[t] = (S.seq[t] || 0) + 1;
  const pre = t === "o" ? "3D" : "T";
  return `${pre}-2612-${String(S.seq[t]).padStart(4, "0")}`;
};
const today = () => new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function updateBadge() {
  const n = S.cart.reduce((a, i) => a + i.qty, 0);
  const b = $("#cartCount"); b.textContent = n; b.hidden = !n;
}

/* ---------- yardımcılar ---------- */
const P = (slug) => PRODUCTS.find((p) => p.slug === slug);
const C = (slug) => CATS.find((c) => c.slug === slug);
const visibleCats = () => CATS;
// Ürün fotoğrafı varsa çizimin üstüne gelir; yoksa çizim kalır.
const PIMG = (slug, alt) => slug ? `<img class="pimg" src="img/urun-${slug}.jpg" alt="${esc(alt || "")}" loading="lazy" onerror="this.remove()" onload="this.parentNode.classList.add('has')">` : "";
function prodCard(p) {
  return `<a class="prod" href="#urun-${p.slug}"><div class="pic">${ART(p.art, p.color)}${PIMG(p.slug, p.name)}</div>
  <div class="spec">${esc(p.size)} · ${esc(p.mat)}</div><div class="nm">${esc(p.name)}</div>
  <div class="ft"><span class="pr">${tl(p.price)}</span><span class="mt">${p.days} günde kargoda</span></div></a>`;
}
const cartTotals = () => {
  const sub = S.cart.reduce((a, i) => a + i.price * i.qty, 0);
  const ship = sub === 0 || sub >= SITE.freeShippingFrom ? 0 : SITE.shipping;
  return { sub, ship, tot: sub + ship };
};
function addToCart(item) {
  const ex = S.cart.find((i) => i.id === item.id);
  if (ex && !item.quote) ex.qty += item.qty; else if (!ex) S.cart.push(item);
  save(); toast("Sepete eklendi");
}

/* ---------- sayfalar ---------- */
const V = {};

V.anasayfa = () => `
<section class="hero"><div class="wrap">
  <div class="txt">
    <h1>Kırılan parçayı ölçüyor, aynısını basıyoruz.</h1>
    <p class="lead">Dolap kulpu, çamaşır makinesi mandalı, araç içi klips. Fotoğrafını ve ölçüsünü gönderin, 24 saat içinde fiyatını söyleyelim.</p>
    <div class="btn-row"><a class="btn big" href="#parcani-yaptir">Parçanı yaptır</a><a class="btn sec big" href="#urunler">Hazır ürünlere bak</a></div>
    <div class="facts"><div><b>24 saat</b><span class="mono">içinde fiyat</span></div><div><b>2 – 5 gün</b><span class="mono">içinde kargoda</span></div><div><b>5 malzeme</b><span class="mono">PLA'dan PA-CF'ye</span></div></div>
  </div>
  <figure class="pic" style="margin:0"><img src="img/parca-yaptir.jpg" alt="Kırık gri mandal ile 3D yazıcıda basılan yenisi yan yana, yeni parça kumpasla ölçülüyor">
    <figcaption class="cap"><span class="mono">Eski: kırık parça</span><span class="mono new">Yeni: ölçüsüyle basıldı</span></figcaption></figure>
</div></section>

<section><div class="wrap">
  <div class="sec-head"><h2>Parça yaptırmak üç adım</h2><a class="link" href="#parcani-yaptir">Hemen başla</a></div>
  <div class="steps">
    <div><span class="mono">Fotoğraf ve ölçü</span><b>Gönderin</b><p>Önden, yandan ve üstten üç fotoğraf. Yanına cetvel koyun ya da kumpasla ölçün.</p></div>
    <div><span class="mono">24 saat içinde</span><b>Fiyatı onaylayın</b><p>Malzemeyi, fiyatı ve teslim gününü yazarız. Onaylarsanız ödemeyi sitede yaparsınız.</p></div>
    <div><span class="mono">2 – 5 iş günü</span><b>Kapınızda</b><p>Basar, ölçüsünü kontrol eder, kargoya veririz.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="sec-head"><h2>Hazır ürünler</h2><div class="cats">${visibleCats().map((c) => `<a class="chip" href="#kategori-${c.slug}">${esc(c.name)}</a>`).join("")}</div></div>
  <div class="grid g4">${[...PRODUCTS.filter((p) => p.featured && !C(p.cat).gated), ...PRODUCTS.filter((p) => !p.featured && !C(p.cat).gated)].slice(0, 8).map(prodCard).join("")}</div>
  <div style="margin-top:36px"><a class="btn sec" href="#urunler">Tüm ürünleri gör</a></div>
</div></section>

<section class="panel"><div class="wrap split">
  <div><h2>Hangi malzemeyle basalım?</h2><p class="lead" style="margin:0">Parçanın nerede duracağını söyleyin, malzemeyi biz önerelim. Güneş altında kalan araç içi parça PLA ile basılmaz.</p></div>
  <div class="matlist">${MATS.map(([n, d, h, t]) => `<div class="matrow"><b>${n}</b><div><span class="gauge" aria-hidden="true"><i style="width:${h ? Math.round(h / 110 * 100) : 0}%"></i></span><div class="mono" style="margin-top:4px">${d}</div></div><span class="mono t">${t}</span></div>`).join("")}
  <div class="mono">Isıya dayanım değerleri yaklaşıktır.</div></div>
</div></section>

<section><div class="wrap split">
  <div><h2>Model dosyanız var mı?</h2><p class="lead">STL ya da 3MF dosyasını yükleyin. Ölçüsünü ve tahmini fiyatını hemen görün, kesin fiyatı 24 saat içinde gönderelim.</p><a class="btn sec" href="#model-yukle">Dosya yükle</a></div>
  <div class="modelbox"><svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><path d="M60 14l40 22v48L60 106 20 84V36z" fill="#f2f2ef" stroke="#141414" stroke-width="2"/><path d="M20 36l40 22 40-22M60 58v48" stroke="#141414" stroke-width="2" fill="none"/></svg>
    <div><div style="font-weight:700">braket.stl</div><div class="mono">64,0 × 38,5 × 22,0 mm · 18,6 cm³</div><div class="mono">PETG · %25 doluluk</div><div class="est2">Tahmini fiyat aralığı</div><div class="mono">Dosyanızı yükleyince burada görünür.</div></div></div>
</div></section>

<section class="story panel"><div class="wrap split">
  <div class="stage" id="stage">
    <div class="fallback">${heroArt()}</div>
    <canvas id="x2d" aria-label="Atölyemizdeki iki nozullu 3D yazıcının, iki renkli bir saksıyı katman katman bastığı animasyon" role="img"></canvas>
    <div class="drag" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>Sürükleyip çevir</div>
    <div class="sim" aria-live="off"><div class="t"><span class="dot"></span>Baskı simülasyonu</div><div class="s">Geometrik saksı · iki renk</div>
      <div class="bar2"><i id="simBar"></i></div><div class="row"><span>Katman</span><b id="simLayer">0 / 56</b></div></div>
  </div>
  <div>
    <h2>Sivas'ta, bir baba ve kızın atölyesi</h2>
    <p>Evde küçük bir plastik parça kırıldığında çoğu zaman ya cihazın tamamını değiştirmek ya da haftalarca yedek parça beklemek gerekiyor. Biz o parçayı ölçüp yeniden basıyoruz.</p>
    <p>Her işi kendimiz çiziyor, kendimiz basıyor, paketlemeden önce ölçüsünü kontrol ediyoruz. Yanda gördüğünüz, atölyemizdeki iki nozullu yazıcının bir saksıyı katman katman basışı.</p>
    <a class="link" href="#sss">Merak edilenler</a>
  </div>
</div></section>

<section class="plain" id="sss"><div class="wrap faqwrap">
  <div><h2>Sık sorulanlar</h2><p class="hint" style="font-size:16px">Cevabını bulamadığınız soruyu WhatsApp'tan sorabilirsiniz.</p></div>
  <div>${faq().map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</div></section>`;

const MATS = [
  ["PLA", "Ev içi, dekor, düzenleyici", 55, "~55 °C"],
  ["PETG", "Kulp, mandal, mutfak ve banyo", 70, "~70 °C"],
  ["ASA", "Araç içi, balkon, güneş alan yer", 95, "~95 °C"],
  ["PA-CF", "Yük taşıyan, sağlam parça", 105, "~105 °C"],
  ["TPU", "Esnek: kapak, ped, conta", 0, "esnek"]
];
function faq() {
  return [
    ["Hangi parçaları yapabiliyorsunuz?", "Ev aletlerinin plastik kulp, mandal, kapak ve tutucuları; araç içi döşeme klipsi, kapak ve tutucular; mobilya ve atölye parçaları. Fren, direksiyon, emniyet kemeri, hava yastığı çevresi ve motor bölmesi parçalarını güvenlik nedeniyle basmıyoruz."],
    ["Hangi malzemeyi kullanıyorsunuz?", "Ev içi ürünlerde PLA veya PETG, sıcak araç içinde güneşe dayanıklı PETG veya ASA, esnek parçalarda TPU, yük taşıyan parçalarda karbon takviyeli naylon (PA-CF)."],
    ["Ne kadar sürede gelir?", "Hazır ürünler 2 ila 5 iş gününde kargoda. Kişiye özel parçalarda süre teklifte yazar."],
    ["Kişiye özel ürünü iade edebilir miyim?", "Size özel ölçüyle üretilen ürünlerde cayma hakkı yoktur. Ama ürün hatalıysa ya da teklifte yazan ölçü payının dışındaysa ücretsiz yeniden basarız."],
    ["Fotoğraftan figür birebir aynı olur mu?", "Birebir olmaz. Baskıdan önce önizlemeyi onayınıza sunarız; beğenmezseniz ödeme yapmazsınız."]
  ];
}
function heroArt() {
  return `<svg viewBox="0 0 420 340" role="img" aria-label="Bir parçayı basan 3D yazıcı">
  <rect x="40" y="20" width="340" height="300" rx="22" fill="#fff" stroke="#d8d8d2" stroke-width="2"/>
  <rect x="60" y="40" width="16" height="260" rx="6" fill="#d8d3ca"/><rect x="344" y="40" width="16" height="260" rx="6" fill="#d8d3ca"/>
  <rect x="60" y="110" width="300" height="14" rx="6" fill="#9fb0c6"/>
  <g><rect x="186" y="92" width="58" height="50" rx="8" fill="#2b2f34"/><rect x="206" y="142" width="18" height="16" fill="#1b1f24"/><path d="M211 158h8l-4 9z" fill="#f0a43a"/><circle cx="196" cy="104" r="4" fill="#22a06b"/></g>
  <rect x="96" y="262" width="228" height="12" rx="4" fill="#1b1f24"/><rect x="84" y="274" width="252" height="22" rx="6" fill="#d8d3ca"/>
  <g fill="#c93a1c"><rect x="150" y="246" width="120" height="16" rx="3"/><rect x="160" y="230" width="100" height="16" rx="3" opacity=".9"/><rect x="170" y="214" width="80" height="16" rx="3" opacity=".8"/><rect x="185" y="198" width="50" height="16" rx="3" opacity=".7"/><rect x="200" y="182" width="20" height="16" rx="3" opacity=".55"/></g>
  <path d="M215 167v12" stroke="#f0a43a" stroke-width="3" stroke-dasharray="3 3"/>
  <g font-family="Inter,sans-serif" font-size="13" fill="#5b6470"><text x="290" y="200">katman katman</text><path d="M286 196h-24" stroke="#9fb0c6" stroke-width="1.5"/></g>
  </svg>`;
}

V.urunler = (catSlug, q) => {
  const cat = catSlug ? C(catSlug) : null;
  const term = (q || "").trim().toLocaleLowerCase("tr");
  const list = PRODUCTS.filter((p) => (!cat || p.cat === cat.slug) && (!term || (p.name + " " + p.desc).toLocaleLowerCase("tr").includes(term)));
  return `<div class="wrap" style="padding-bottom:72px">
  <div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / ${cat ? `<a href="#urunler">Ürünler</a> / ${esc(cat.name)}` : "Ürünler"}</div>
  <div class="pagehead"><h1>${term ? `“${esc(q.trim())}” için sonuçlar` : cat ? esc(cat.name) : "Hazır ürünler"}</h1><p>${cat ? esc(cat.desc) : "Siparişinize göre basılan hazır ürünler. Aradığınızı bulamazsanız parçanızı ölçüsüne göre yaptırabilirsiniz."}</p></div>
  <div class="cats" style="margin:0 0 28px"><a class="chip ${cat ? "" : "on"}" href="#urunler">Tümü</a>${visibleCats().map((c) => `<a class="chip ${cat && cat.slug === c.slug ? "on" : ""}" href="#kategori-${c.slug}">${esc(c.name)}</a>`).join("")}</div>
  ${cat && cat.gated ? `<div class="note">Bu kategori, ödeme kuruluşunun onayından sonra satışa açılacak. Önizlemede ürünler görünür ama sepete eklenemez. Silahın ana parçaları, susturucu, şarjör ve lazer nişangah hiçbir zaman basılmaz.</div>` : ""}
  ${list.length ? `<div class="grid g4">${list.map(prodCard).join("")}</div>` : `<div class="custom" style="margin-top:0"><div><b>Bu aramaya uyan ürün yok.</b><p>Parçanın fotoğrafını ve ölçüsünü gönderin, aynısını basalım.</p></div><a class="btn" href="#parcani-yaptir">Parçanı yaptır</a></div>`}</div>`;
};

V.urun = (slug) => {
  const p = P(slug); if (!p) return notFound();
  const cat = C(p.cat);
  const gated = cat.gated;
  const heat = { PLA: "~55 °C", PETG: "~70 °C", ASA: "~95 °C", "PA-CF": "~105 °C" }[p.mat];
  const related = PRODUCTS.filter((r) => r.cat === p.cat && r.slug !== p.slug).slice(0, 4);
  return `<div class="wrap">
  <div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / <a href="#kategori-${cat.slug}">${esc(cat.name)}</a> / ${esc(p.name)}</div>
  <div class="pp">
    <div class="pic">${ART(p.art, p.color)}${PIMG(p.slug, p.name)}</div>
    <div>
      <div class="stock">Siparişe basılır · ${p.days} iş gününde kargoda</div>
      <h1>${esc(p.name)}</h1>
      <div class="price">${tl(p.price)}<small>KDV dahil</small></div>
      <p class="desc">${esc(p.desc)}</p>
      <dl class="specs"><div><dt>Ölçü</dt><dd>${esc(p.size)}</dd></div><div><dt>Malzeme</dt><dd>${esc(p.mat)}${heat ? `, ısıya dayanım ${heat}` : ""}</dd></div><div><dt>Üretim</dt><dd>Sivas'ta, siparişinize göre basılır</dd></div></dl>
      ${p.custom ? `<div class="note blue">Bu ürün siparişinize göre ölçülendirilir. Sipariş notuna ölçü ya da model bilgisini yazın. Kişiye özel üretildiği için cayma hakkı kapsamında iade alınmaz; hatalı üründe ücretsiz yeniden basarız.</div>` : ""}
      ${p.loadBearing ? `<div class="note">Yük taşıyan parça. Karbon takviyeli naylonla basılır ve satıştan önce atışta test edilir. Atıştan önce montajı kontrol edin.</div>` : ""}
      ${gated ? `<div class="note">Bu ürün silah veya silah parçası değildir; ateşli silahın işleyişine etki etmez. Kategori ödeme kuruluşu onayından sonra satışa açılacak.</div>` : ""}
      <div class="field" style="margin-top:18px"><label for="note-${p.slug}">Sipariş notu <span class="hint">(isteğe bağlı)</span></label><input id="note-${p.slug}" data-k placeholder="Renk tercihi, araç modeli, ölçü..."></div>
      <div class="btn-row">
        <div class="qty"><button type="button" data-q="-1" aria-label="Azalt">−</button><span id="qv">1</span><button type="button" data-q="1" aria-label="Artır">+</button></div>
        <button id="add" style="flex:1;min-width:180px" ${gated ? "disabled" : ""}>${gated ? "Yakında satışta" : "Sepete ekle"}</button>
      </div>
      <div class="custom"><div><b>Sizin parçanız farklı mı?</b><p>Ölçüsünü yazın, aynısını sizin ölçünüze basalım.</p></div><a class="link" href="#parcani-yaptir">Ölçüye göre yaptır</a></div>
    </div>
  </div></div>
  ${related.length ? `<section style="border-top:1px solid var(--line);border-bottom:0"><div class="wrap"><h2>${esc(cat.name)} kategorisinden</h2><div class="grid g4" style="margin-top:24px">${related.map(prodCard).join("")}</div></div></section>` : ""}`;
};
function bindUrun(slug) {
  const p = P(slug); if (!p) return;
  let q = 1;
  $$("[data-q]").forEach((b) => b.onclick = () => { q = Math.max(1, Math.min(20, q + +b.dataset.q)); $("#qv").textContent = q; });
  const add = $("#add");
  if (add && !add.disabled) add.onclick = () => {
    const note = $(`#note-${p.slug}`).value.trim();
    addToCart({ id: p.slug + (note ? "|" + note : ""), slug: p.slug, name: p.name, price: p.price, qty: q, art: p.art, color: p.color, note, custom: !!p.custom });
    delete S.drafts[`note-${p.slug}`]; save();
  };
}

V.sepet = () => {
  const t = cartTotals();
  if (!S.cart.length) return `<div class="wrap" style="padding:48px 20px"><h1>Sepetin boş</h1><p>Hazır ürünlere göz atabilir ya da parçanızı yaptırabilirsiniz.</p><a class="btn" href="#urunler">Ürünlere git</a></div>`;
  const under = t.sub < SITE.minOrder;
  return `<div class="wrap"><div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / Sepet</div><h1>Sepet</h1>
  <div class="two"><div>${S.cart.map((i, n) => `<div class="line"><div class="thumb" style="background:${TINT(i.color)}">${ART(i.art, i.color)}${PIMG(i.slug, i.name)}</div>
    <div><div style="font-weight:600">${esc(i.name)}</div>${i.note ? `<div class="hint">Not: ${esc(i.note)}</div>` : ""}${i.custom ? `<div class="hint">Kişiye özel üretim</div>` : ""}
    <div class="qty" style="margin-top:8px">${i.quote ? `<span style="padding:6px 12px">1 adet teklif</span>` : `<button data-d="${n}" data-v="-1" aria-label="Azalt">−</button><span>${i.qty}</span><button data-d="${n}" data-v="1" aria-label="Artır">+</button>`}</div></div>
    <div style="text-align:right"><div style="font-weight:700">${tl(i.price * i.qty)}</div><button class="sec" data-rm="${n}" style="margin-top:8px;min-height:36px;padding:6px 12px">Kaldır</button></div></div>`).join("")}</div>
  <div class="card sum"><h3>Özet</h3><div><span>Ara toplam</span><span>${tl(t.sub)}</span></div><div><span>Kargo</span><span>${t.ship ? tl(t.ship) : "Ücretsiz"}</span></div>
    <div class="tot"><span>Toplam</span><span>${tl(t.tot)}</span></div>
    ${t.ship ? `<p class="hint">${tl(SITE.freeShippingFrom - t.sub)} daha ekle, kargo ücretsiz olsun.</p>` : ""}
    ${under ? `<div class="note">En düşük sipariş tutarı ${tl(SITE.minOrder)}. Küçük siparişlerde kargo ve hazırlık maliyeti ürünü geçiyor.</div>` : ""}
    ${under ? `<button disabled style="width:100%;margin-top:10px">Ödemeye geç</button>` : `<a class="btn" href="#odeme" style="width:100%;margin-top:10px">Ödemeye geç</a>`}</div></div></div>`;
};
function bindSepet() {
  $$("[data-d]").forEach((b) => b.onclick = () => { const i = S.cart[+b.dataset.d]; i.qty = Math.max(1, i.qty + +b.dataset.v); save(); render(); });
  $$("[data-rm]").forEach((b) => b.onclick = () => { S.cart.splice(+b.dataset.rm, 1); save(); render(); });
}

V.odeme = () => {
  if (!S.cart.length) return V.sepet();
  const t = cartTotals();
  const items = S.cart.map((i) => `<li>${esc(i.name)} × ${i.qty}: ${tl(i.price * i.qty)}${i.custom ? " (kişiye özel üretim, cayma hakkı yok)" : ""}</li>`).join("");
  return `<div class="wrap"><div class="crumbs"><a href="#sepet">Sepet</a> / Ödeme</div><h1>Siparişi tamamla</h1>
  <div class="two"><form id="co" novalidate>
    <h3>İletişim</h3>
    <div class="row2"><div class="field"><label for="co-ad">Ad soyad</label><input id="co-ad" data-k required autocomplete="name"></div>
    <div class="field"><label for="co-tel">Telefon</label><input id="co-tel" data-k required inputmode="tel" autocomplete="tel"></div></div>
    <div class="field"><label for="co-mail">E-posta</label><input id="co-mail" data-k type="email" required autocomplete="email"></div>
    <h3 style="margin-top:10px">Teslimat adresi</h3>
    <div class="row2"><div class="field"><label for="co-il">İl</label><input id="co-il" data-k required value="Sivas"></div>
    <div class="field"><label for="co-ilce">İlçe</label><input id="co-ilce" data-k required></div></div>
    <div class="field"><label for="co-adres">Açık adres</label><textarea id="co-adres" data-k required></textarea></div>
    <div class="field"><label for="co-fatura">Fatura</label><select id="co-fatura" data-k><option value="bireysel">Bireysel</option><option value="kurumsal">Kurumsal (unvan ve vergi numarası)</option></select></div>
    <h3 style="margin-top:10px">Sözleşmeler</h3>
    <div class="legalbox"><strong>Ön bilgilendirme formu (özet, taslak)</strong><ul>${items}</ul>Kargo: ${t.ship ? tl(t.ship) : "ücretsiz"} · Toplam: ${tl(t.tot)} (KDV dahil). Katalog ürünlerinde teslimden itibaren 14 gün cayma hakkın var. Kişiye özel üretilen ürünlerde cayma hakkı yoktur; ayıplı mal hakların her üründe geçerlidir. Satıcı bilgileri şirket açılınca eklenecek.</div>
    <label class="check"><input type="checkbox" id="co-on"> Ön bilgilendirme formunu okudum.</label>
    <div class="legalbox" style="margin-top:10px"><strong>Mesafeli satış sözleşmesi (taslak)</strong><p>Bu sözleşme, sitemizden verdiğiniz siparişin satış ve teslim koşullarını 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği'ne göre düzenler. Tam metin avukat onayından sonra burada yer alacak.</p></div>
    <label class="check"><input type="checkbox" id="co-ms"> Mesafeli satış sözleşmesini onaylıyorum.</label>
    <h3 style="margin-top:22px">Ödeme</h3>
    <div class="note blue">Önizlemede ödeme deneme modunda. Gerçek sitede bu adımda iyzico'nun güvenli ödeme sayfası açılacak; kart bilgileri bizim sitemize hiç gelmeyecek.</div>
    <div id="co-err" class="err" role="alert"></div>
    <button type="submit" style="width:100%;margin-top:6px">Siparişi onayla (deneme ödemesi)</button>
  </form>
  <div class="card sum"><h3>Sipariş özeti</h3>${S.cart.map((i) => `<div><span>${esc(i.name)} × ${i.qty}</span><span>${tl(i.price * i.qty)}</span></div>`).join("")}
  <div><span>Kargo</span><span>${t.ship ? tl(t.ship) : "Ücretsiz"}</span></div><div class="tot"><span>Toplam</span><span>${tl(t.tot)}</span></div></div></div></div>`;
};
function bindOdeme() {
  const f = $("#co"); if (!f) return;
  f.onsubmit = (e) => {
    e.preventDefault();
    const need = ["co-ad", "co-tel", "co-mail", "co-il", "co-ilce", "co-adres"].filter((id) => !$("#" + id).value.trim());
    const err = $("#co-err");
    if (need.length) { err.textContent = "Lütfen tüm alanları doldur."; $("#" + need[0]).focus(); return; }
    if (!/^\S+@\S+\.\S+$/.test($("#co-mail").value)) { err.textContent = "E-posta adresini kontrol et."; $("#co-mail").focus(); return; }
    if (!$("#co-on").checked || !$("#co-ms").checked) { err.textContent = "Devam etmek için iki sözleşme kutusunu da işaretleyin."; return; }
    const t = cartTotals();
    const no = nextNo("o");
    S.orders.unshift({ no, date: today(), items: S.cart.map((i) => ({ name: i.name, qty: i.qty, price: i.price, custom: i.custom })), total: t.tot, status: "Ödendi (deneme)",
      name: $("#co-ad").value.trim(), city: $("#co-il").value.trim(), track: "" });
    S.cart.forEach((i) => { if (i.quote) { const q = S.quotes.find((x) => x.no === i.quote); if (q) q.status = "PAID"; } });
    S.cart = [];
    ["co-ad", "co-tel", "co-mail", "co-il", "co-ilce", "co-adres", "co-fatura"].forEach((k) => delete S.drafts[k]);
    save(); location.hash = "siparis-" + no;
  };
}

V.siparis = (no) => {
  const o = S.orders.find((x) => x.no === no); if (!o) return notFound();
  return `<div class="wrap" style="padding:48px 20px;max-width:760px">
  <div class="note green" style="font-size:17px">Siparişiniz alındı. Sipariş numaranız <strong>${esc(o.no)}</strong>.</div>
  <h1 style="margin-top:20px">Teşekkürler, ${esc(o.name.split(" ")[0])}</h1>
  <p>Siparişin üretime alındığında ve kargoya verildiğinde e-posta ile haber vereceğiz. Ön bilgilendirme formu ve sözleşme e-postana gönderilecek.</p>
  <div class="card sum">${o.items.map((i) => `<div><span>${esc(i.name)} × ${i.qty}</span><span>${tl(i.price * i.qty)}</span></div>`).join("")}<div class="tot"><span>Toplam</span><span>${tl(o.total)}</span></div></div>
  <p style="margin-top:20px"><a class="btn" href="#hesabim">Siparişlerimi gör</a> <a class="btn sec" href="#yonetim">Yönetim panelinde gör</a></p></div>`;
};

/* ---------- parça yaptır ---------- */
let files = [];
const PSTEPS = ["Parça", "Fotoğraflar", "Ölçüler", "Malzeme", "İletişim"];
let pstep = 0;
V["parcani-yaptir"] = () => `<div class="wrap">
  <div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / Parçanı yaptır</div>
  <div class="pagehead"><h1>Parçanı yaptır</h1><p>Model dosyanız olmasa da olur. Fotoğraf ve ölçü yeterli; çizimi biz yaparız, 24 saat içinde fiyatı yazarız. Ödemeyi yalnızca fiyatı onaylarsanız yaparsınız.</p></div>
  <div class="formwrap"><div>
  <div class="stepper">${PSTEPS.map((s, i) => `<span class="${i < pstep ? "done" : i === pstep ? "on" : ""}">${i + 1}. ${s}</span>`).join("")}</div>
  <form id="pf" novalidate>
   <div data-s="0" ${pstep !== 0 ? "hidden" : ""}>
    <div class="field"><label for="pf-ne">Bu parça ne işe yarıyor?</label><textarea id="pf-ne" data-k placeholder="Örnek: Bulaşık makinesinin alt sepet tekerleği, kırıldı."></textarea></div>
    <div class="row2"><div class="field"><label for="pf-yer">Nerede kullanılıyor?</label><select id="pf-yer" data-k><option>Ev</option><option>Araç içi</option><option>Atölye / iş yeri</option><option>Diğer</option></select></div>
    <div class="field"><label for="pf-adet">Adet</label><input id="pf-adet" data-k type="number" min="1" max="100" value="1"></div></div>
    <div id="pf-arac" class="note" hidden>Güvenlik nedeniyle fren, direksiyon, emniyet kemeri, hava yastığı çevresi ve motor bölmesi parçalarını basmıyoruz.
      <label class="check" style="margin-top:8px"><input type="checkbox" id="pf-guv"> Parçam bunlardan biri değil.</label></div>
   </div>
   <div data-s="1" ${pstep !== 1 ? "hidden" : ""}>
    <div class="drop" id="drop" tabindex="0" role="button" aria-label="Fotoğraf seç">
      <svg viewBox="0 0 120 70" width="160" style="margin:0 auto 10px" aria-hidden="true"><rect x="10" y="10" width="100" height="50" rx="8" fill="#fff" stroke="#d3cdc1"/><rect x="30" y="28" width="44" height="16" rx="4" fill="#9aa0a6"/><path d="M20 54h80" stroke="#141414" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${22 + i * 10} 54v-5" stroke="#141414" stroke-width="2"/>`).join("")}</svg>
      <strong>Fotoğrafları buraya bırakın ya da seçin</strong><div class="hint">En az 3 fotoğraf: önden, yandan, üstten. Yanına cetvel ya da kumpas koyun. JPEG, PNG, WebP, en fazla 8 fotoğraf.</div>
      <input type="file" id="pf-file" accept="image/*" multiple hidden>
    </div>
    <div class="thumbs" id="thumbs"></div>
   </div>
   <div data-s="2" ${pstep !== 2 ? "hidden" : ""}>
    <p class="hint">Ölçüleri milimetre olarak yazın. Ölçemiyorsanız sorun değil, aşağıdaki kutuyu işaretleyin.</p>
    <div class="row2"><div class="field"><label for="pf-u">Uzunluk (mm)</label><input id="pf-u" data-k inputmode="decimal"></div><div class="field"><label for="pf-g">Genişlik (mm)</label><input id="pf-g" data-k inputmode="decimal"></div></div>
    <div class="row2"><div class="field"><label for="pf-y">Yükseklik (mm)</label><input id="pf-y" data-k inputmode="decimal"></div><div class="field"><label for="pf-d">Delik çapı / diğer (mm)</label><input id="pf-d" data-k inputmode="decimal"></div></div>
    <label class="check"><input type="checkbox" id="pf-olcemem" data-k> Ölçemiyorum, parçayı kargoyla ya da elden gönderebilirim.</label>
   </div>
   <div data-s="3" ${pstep !== 3 ? "hidden" : ""}>
    <div class="field"><label for="pf-isi">Parça ısıya ya da güneşe maruz kalıyor mu?</label><select id="pf-isi" data-k><option>Hayır</option><option>Evet, sıcak araç içi</option><option>Evet, sıcak yüzey / mutfak</option></select></div>
    <div class="field"><label for="pf-mat">Malzeme tercihi</label><select id="pf-mat" data-k><option>Siz önerin</option><option>PLA</option><option>PETG</option><option>ASA</option><option>TPU (esnek)</option></select></div>
    <div class="note blue" id="pf-oneri">Önerimiz: ev içinde PLA ya da PETG, sıcak araç içinde PETG ya da ASA.</div>
   </div>
   <div data-s="4" ${pstep !== 4 ? "hidden" : ""}>
    <div class="row2"><div class="field"><label for="pf-ad">Ad soyad</label><input id="pf-ad" data-k autocomplete="name"></div><div class="field"><label for="pf-tel">Telefon</label><input id="pf-tel" data-k inputmode="tel" autocomplete="tel"></div></div>
    <div class="field"><label for="pf-mail">E-posta</label><input id="pf-mail" data-k type="email" autocomplete="email"></div>
    <div class="field"><label for="pf-ter">Teklifi nereden iletelim?</label><select id="pf-ter" data-k><option>E-posta</option><option>WhatsApp</option><option>Telefon</option></select></div>
    <p class="hint">Bilgileriniz <a href="#yasal-kvkk">aydınlatma metni</a> kapsamında yalnızca bu teklif ve sipariş için kullanılır.</p>
   </div>
   <div id="pf-err" class="err" role="alert"></div>
   <div style="display:flex;gap:10px;margin-top:16px">${pstep ? `<button type="button" class="sec" id="pf-back">Geri</button>` : ""}<button type="submit" style="margin-left:auto">${pstep === 4 ? "Teklif iste" : "Devam"}</button></div>
  </form></div>
  <aside class="side">
    <div class="box p"><b>İyi bir fotoğraf nasıl çekilir?</b>
      <svg viewBox="0 0 260 120" role="img" aria-label="Parçanın yanına cetvel konmuş örnek çekim" style="width:100%;background:#fff;margin:8px 0 10px"><rect x="40" y="34" width="110" height="40" rx="8" fill="#9aa0a6"/><rect x="20" y="88" width="220" height="16" fill="#fff" stroke="#141414"/><path d="M30 88v8M50 88v6M70 88v8M90 88v6M110 88v8M130 88v6M150 88v8M170 88v6M190 88v8M210 88v6M230 88v8" stroke="#141414"/><path d="M40 22h110M40 16v12M150 16v12" stroke="#c93a1c"/></svg>
      <p>Gün ışığında, düz bir zeminde çekin. Cetvel parçayla aynı hizada olsun; önden, yandan ve üstten birer fotoğraf yeterli.</p></div>
    <div class="box"><b>Sonrasında ne olur?</b><p>Çizimi hazırlarız; fiyatı ve teslim gününü seçtiğiniz yoldan iletiriz. İlk baskıda ölçüyü bir prova parçayla doğrularız.</p></div>
    <div class="box"><b>Basmadığımız işler</b><p>Silah ve silah parçası; fren, direksiyon, emniyet kemeri ve hava yastığı çevresi; plaka, kimlik ve resmi belge; marka logosu ve çizgi film karakteri.</p></div>
  </aside></div></div>`;
function showThumbs() {
  const t = $("#thumbs"); if (!t) return;
  t.innerHTML = "";
  files.forEach((f) => { const img = document.createElement("img"); img.alt = f.name; img.src = f.url; t.appendChild(img); });
}
function bindParca() {
  const f = $("#pf"); if (!f) return;
  const yer = $("#pf-yer");
  const arac = () => { $("#pf-arac").hidden = yer.value !== "Araç içi"; };
  yer.onchange = arac; arac();
  const drop = $("#drop"), inp = $("#pf-file");
  if (drop) {
    drop.onclick = () => inp.click();
    drop.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } };
    drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
    drop.ondragleave = () => drop.classList.remove("over");
    drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); take(e.dataTransfer.files); };
    inp.onchange = () => take(inp.files);
  }
  function take(list) {
    [...list].filter((x) => x.type.startsWith("image/")).slice(0, 8 - files.length).forEach((x) => files.push({ name: x.name, url: URL.createObjectURL(x) }));
    showThumbs();
  }
  showThumbs();
  const err = $("#pf-err");
  const back = $("#pf-back"); if (back) back.onclick = () => { pstep--; render(); };
  f.onsubmit = (e) => {
    e.preventDefault(); err.textContent = "";
    if (pstep === 0) {
      if (!$("#pf-ne").value.trim()) { err.textContent = "Parçanın ne işe yaradığını kısaca yazın."; return; }
      if (yer.value === "Araç içi" && !$("#pf-guv").checked) { err.textContent = "Araç içi parçalarda güvenlik kutusunu işaretlemen gerekiyor."; return; }
    }
    if (pstep === 1 && files.length < 3) { err.textContent = `En az 3 fotoğraf ekle (şu an ${files.length}).`; return; }
    if (pstep === 2 && !$("#pf-olcemem").checked && !["pf-u", "pf-g", "pf-y"].some((k) => $("#" + k).value.trim())) { err.textContent = "En az bir ölçü yazın ya da ölçemediğinizi işaretleyin."; return; }
    if (pstep < 4) { pstep++; render(); return; }
    if (!$("#pf-ad").value.trim() || !/^\S+@\S+\.\S+$/.test($("#pf-mail").value)) { err.textContent = "Ad soyad ve geçerli bir e-posta gerekli."; return; }
    const v = (k) => $("#" + k).value.trim();
    const no = nextNo("q");
    S.quotes.unshift({ no, kind: "Parça yaptırma", date: today(), desc: v("pf-ne"), usage: v("pf-yer"), qty: +v("pf-adet") || 1,
      dims: $("#pf-olcemem").checked ? "Müşteri parçayı gönderecek" : ["pf-u", "pf-g", "pf-y", "pf-d"].map((k) => v(k)).filter(Boolean).join(" × ") + " mm",
      mat: v("pf-mat"), heat: v("pf-isi"), name: v("pf-ad"), mail: v("pf-mail"), tel: v("pf-tel"), contact: v("pf-ter"), photos: files.map((x) => x.name), status: "NEW" });
    Object.keys(S.drafts).filter((k) => k.startsWith("pf-")).forEach((k) => delete S.drafts[k]);
    files = []; pstep = 0; save(); location.hash = "teklif-" + no;
  };
}

/* ---------- fotoğraftan figür ---------- */
const BOYS = [["Küçük", "yaklaşık 6 cm", 55000], ["Orta", "yaklaşık 10 cm", 85000], ["Büyük", "yaklaşık 15 cm", 140000]];
V["fotograftan-figur"] = () => `<div class="wrap" style="max-width:820px;padding-bottom:48px">
  <div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / Fotoğraftan figür</div>
  <h1>Fotoğraftan figür</h1><p class="hint">Evcil hayvanınızın, evinizin ya da sevdiğiniz bir nesnenin fotoğrafından figür basıyoruz. Baskıdan önce önizlemeyi onayınıza sunuyoruz; beğenmezseniz ödeme yapmazsınız.</p>
  <form id="ff" novalidate>
   <fieldset style="border:0;padding:0;margin:18px 0"><legend style="font-weight:600;margin-bottom:8px">Boy</legend>
   <div class="grid g3">${BOYS.map(([n, d, p], i) => `<label class="card check" style="align-items:center"><input type="radio" name="boy" value="${i}" id="ff-boy-${i}" ${i === 1 ? "checked" : ""}> <span><strong>${n}</strong><br><span class="hint">${d} · ${tl(p)}</span></span></label>`).join("")}</div></fieldset>
   <div class="field"><label for="ff-konu">Ne bastıralım?</label><select id="ff-konu" data-k><option>Evcil hayvan</option><option>Nesne</option><option>Bina / yapı</option><option>Kişi</option></select></div>
   <div id="ff-kisi" class="note" hidden><label class="check"><input type="checkbox" id="ff-izin"> Fotoğraftaki kişinin bu kullanım için izni var; 18 yaşından küçükse velisiyim.</label></div>
   <div class="field"><label for="ff-file">Fotoğraflar (1 ila 5)</label><input type="file" id="ff-file" accept="image/*" multiple></div>
   <div class="field"><label for="ff-not">Notun</label><textarea id="ff-not" data-k placeholder="Renk, poz, altlıkta yazı..."></textarea></div>
   <div class="row2"><div class="field"><label for="ff-ad">Ad soyad</label><input id="ff-ad" data-k></div><div class="field"><label for="ff-mail">E-posta</label><input id="ff-mail" data-k type="email"></div></div>
   <div class="note blue">Sonuç fotoğrafla birebir aynı olmaz. Ünlü kişilerin, çizgi film karakterlerinin ve marka logolarının figürünü yapmıyoruz.</div>
   <div id="ff-err" class="err" role="alert"></div>
   <button type="submit">Önizleme iste</button>
  </form></div>`;
function bindFigur() {
  const f = $("#ff"); if (!f) return;
  const k = $("#ff-konu"); const s = () => { $("#ff-kisi").hidden = k.value !== "Kişi"; }; k.onchange = s; s();
  f.onsubmit = (e) => {
    e.preventDefault(); const err = $("#ff-err"); err.textContent = "";
    const fl = $("#ff-file").files;
    if (!fl.length) { err.textContent = "En az bir fotoğraf ekleyin."; return; }
    if (k.value === "Kişi" && !$("#ff-izin").checked) { err.textContent = "Kişi figürü için izin kutusunu işaretlemen gerekiyor."; return; }
    if (!$("#ff-ad").value.trim() || !/^\S+@\S+\.\S+$/.test($("#ff-mail").value)) { err.textContent = "Ad soyad ve geçerli bir e-posta gerekli."; return; }
    const b = BOYS[+$("input[name=boy]:checked").value];
    const no = nextNo("q");
    S.quotes.unshift({ no, kind: "Fotoğraftan figür", date: today(), desc: `${b[0]} boy (${b[1]}), konu: ${k.value}. ${$("#ff-not").value.trim()}`, usage: "Figür", qty: 1, dims: b[1], mat: "PLA",
      name: $("#ff-ad").value.trim(), mail: $("#ff-mail").value.trim(), contact: "E-posta", photos: [...fl].map((x) => x.name).slice(0, 5), suggested: b[2], status: "NEW" });
    Object.keys(S.drafts).filter((x) => x.startsWith("ff-")).forEach((x) => delete S.drafts[x]);
    save(); location.hash = "teklif-" + no;
  };
}

/* ---------- model yükle ---------- */
const PRM = { tlPerG: 1.35, machine: 21, pack: 20,
  dens: { PLA: 1.24, PETG: 1.27, ASA: 1.07, TPU: 1.21 }, speed: { PLA: [12, 20], PETG: [10, 16], ASA: [9, 14], TPU: [5, 8] }, build: 256 };
let model = null; // {name, vol, area, bbox:[x,y,z], watertight, tris, geo}
V["model-yukle"] = () => `<div class="wrap" style="padding-bottom:48px">
  <div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / Model yükle, fiyat al</div>
  <h1>Model yükle, fiyat al</h1><p class="hint">STL dosyanızı yükleyin; hacmini, ölçüsünü ve tahmini fiyatını hemen görün. Dosya kendi cihazınızda okunur, biz kesin fiyatı 24 saat içinde iletiriz.</p>
  <div class="two" style="margin-top:18px"><div>
    <div id="viewer" aria-label="3B önizleme"></div>
    <div class="drop" id="mdrop" tabindex="0" role="button" style="margin-top:14px"><strong>STL dosyanızı bırakın ya da seçin</strong><div class="hint">En fazla 50 MB. 3MF desteği gerçek sitede eklenecek.</div><input type="file" id="m-file" accept=".stl" hidden></div>
    <p style="margin-top:10px"><button type="button" class="sec" id="m-demo">Dosyam yok, örnek parçayla dene</button></p>
    <div id="m-msg" class="hint" role="status"></div>
  </div>
  <div class="card">
    <h3>Seçimler</h3>
    <div class="row2"><div class="field"><label for="m-mat">Malzeme</label><select id="m-mat" data-k><option>PLA</option><option>PETG</option><option>ASA</option><option>TPU</option></select></div>
    <div class="field"><label for="m-fill">Doluluk</label><select id="m-fill" data-k><option value="0.15">Hafif (%15)</option><option value="0.25" selected>Standart (%25)</option><option value="0.5">Dayanıklı (%50)</option></select></div></div>
    <div class="row2"><div class="field"><label for="m-unit">Dosya birimi</label><select id="m-unit" data-k><option value="1">mm</option><option value="10">cm</option><option value="25.4">inç</option></select></div>
    <div class="field"><label for="m-adet">Adet</label><input id="m-adet" data-k type="number" min="1" max="50" value="1"></div></div>
    <div id="m-out"><p class="hint">Bir dosya yüklediğinde tahmin burada görünecek.</p></div>
  </div></div></div>`;
let three = null;
function loadThree() {
  if (three) return three;
  const add = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const base = "https://cdn.jsdelivr.net/npm/three@0.147.0/";
  three = add(base + "build/three.min.js").then(() => { if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; }).then(() => Promise.all([add(base + "examples/js/loaders/STLLoader.js"), add(base + "examples/js/controls/OrbitControls.js"), add(base + "examples/js/environments/RoomEnvironment.js").catch(() => null)]));
  three.catch(() => { three = null; });
  return three;
}
function analyse(geo) {
  const p = geo.attributes.position.array; const n = p.length / 9;
  let vol = 0, area = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i], ay = p[i + 1], az = p[i + 2], bx = p[i + 3], by = p[i + 4], bz = p[i + 5], cx = p[i + 6], cy = p[i + 7], cz = p[i + 8];
    vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    for (let j = 0; j < 9; j++) { const v = p[i + j], k = j % 3; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  }
  let watertight = null;
  if (n <= 400000) {
    const key = (i) => `${p[i].toFixed(4)},${p[i + 1].toFixed(4)},${p[i + 2].toFixed(4)}`;
    const edges = new Map();
    for (let i = 0; i < p.length; i += 9) {
      const v = [key(i), key(i + 3), key(i + 6)];
      for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; const k = a < b ? a + "|" + b : b + "|" + a; edges.set(k, (edges.get(k) || 0) + 1); }
    }
    watertight = [...edges.values()].every((c) => c === 2);
  }
  return { vol: Math.abs(vol), area, bbox: mx.map((v, k) => v - mn[k]), watertight, tris: n };
}
function estimate() {
  const out = $("#m-out"); if (!out || !model) return;
  const u = +$("#m-unit").value, mat = $("#m-mat").value, fill = +$("#m-fill").value, qty = Math.max(1, +$("#m-adet").value || 1);
  const vol = model.vol * u ** 3 / 1000, area = model.area * u * u / 100, bb = model.bbox.map((x) => x * u);
  const shell = Math.min(vol, area * 0.12), inner = Math.max(vol - shell, 0);
  const grams = (shell + inner * fill) * PRM.dens[mat] * 1.15;
  const [s1, s2] = PRM.speed[mat];
  const hLo = grams / s2, hHi = grams / s1;
  const cost = (h) => grams * PRM.tlPerG + h * PRM.machine + PRM.pack;
  const widen = model.watertight === false ? 1.25 : 1;
  const r10 = (x) => Math.round(x / 10) * 10;
  const lo = Math.max(150, r10(cost(hLo) * 2.5)) * qty, hi = Math.max(r10(cost(hHi) * 3.2 * widen), 160) * qty;
  const big = bb.some((x) => x > PRM.build);
  const f = (x, d = 1) => x.toLocaleString("tr-TR", { maximumFractionDigits: d });
  model.last = { lo: lo * 100, hi: hi * 100, grams, hLo, hHi, mat, fill, qty, bb, vol };
  out.innerHTML = `<div class="hint">Tahmini fiyat (KDV dahil, ${qty} adet)</div><div class="est">${f(lo, 0)} – ${f(hi, 0)} TL</div>
   <div class="kv" style="margin:14px 0"><span>Ölçü</span><span>${bb.map((x) => f(x)).join(" × ")} mm</span><span>Hacim</span><span>${f(vol)} cm³</span><span>Tahmini malzeme</span><span>${f(grams, 0)} g ${esc(mat)}</span><span>Tahmini baskı süresi</span><span>${f(hLo)} – ${f(hHi)} saat</span><span>Üçgen sayısı</span><span>${model.tris.toLocaleString("tr-TR")}</span></div>
   ${model.watertight === false ? `<div class="note">Model kapalı değil görünüyor; onarım gerekebilir, kesin fiyat biraz değişebilir.</div>` : ""}
   ${big ? `<div class="note">Parça yazıcının baskı alanını (${PRM.build} mm) aşıyor; birkaç parçaya bölünerek basılması gerekir.</div>` : ""}
   <div class="field" style="margin-top:12px"><label for="m-mail">Kesin fiyat için e-posta</label><input id="m-mail" data-k type="email"></div>
   <div id="m-err" class="err" role="alert"></div>
   <button id="m-send" style="width:100%">Kesin fiyat iste</button>
   <p class="hint" style="margin-top:8px">Dosyan yalnızca bu sipariş için kullanılır, kimseyle paylaşılmaz.</p>`;
  restoreDrafts(out);
  $("#m-send").onclick = () => {
    const mail = $("#m-mail").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(mail)) { $("#m-err").textContent = "Geçerli bir e-posta adresi yazın."; return; }
    const L = model.last; const no = nextNo("q");
    S.quotes.unshift({ no, kind: "Model yükleme", date: today(), desc: `${model.name}: ${L.bb.map((x) => f(x)).join(" × ")} mm, ${f(L.vol)} cm³, ~${f(L.grams, 0)} g, ~${f(L.hLo)}–${f(L.hHi)} saat`, usage: "Model dosyası", qty: L.qty,
      dims: L.bb.map((x) => f(x)).join(" × ") + " mm", mat: L.mat, name: "", mail, contact: "E-posta", photos: [model.name], est: [L.lo, L.hi], status: "NEW" });
    delete S.drafts["m-mail"]; save(); location.hash = "teklif-" + no;
  };
}
function bindModel() {
  const msg = $("#m-msg"); const vEl = $("#viewer"); if (!vEl) return;
  model = null;
  let scene, cam, ren, ctr, mesh, raf;
  const init = () => {
    const w = vEl.clientWidth, h = vEl.clientHeight;
    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(40, w / h, 0.1, 10000);
    ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); ren.setSize(w, h); ren.setPixelRatio(Math.min(2, devicePixelRatio)); ren.outputEncoding = THREE.sRGBEncoding;
    vEl.innerHTML = ""; vEl.appendChild(ren.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.0));
    const d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(1, 2, 1.5); scene.add(d);
    ctr = new THREE.OrbitControls(cam, ren.domElement); ctr.enableDamping = true;
    const loop = () => { if (!document.body.contains(vEl)) { cancelAnimationFrame(raf); return; } ctr.update(); ren.render(scene, cam); raf = requestAnimationFrame(loop); };
    loop();
  };
  const show = (geo, name) => {
    if (!scene) init();
    if (mesh) scene.remove(mesh);
    geo = geo.index ? geo.toNonIndexed() : geo;
    geo.computeVertexNormals(); geo.center();
    model = Object.assign(analyse(geo), { name });
    mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe8590c, roughness: 0.55, metalness: 0.05 }));
    mesh.rotation.x = -Math.PI / 2; scene.add(mesh);
    const r = Math.max(...model.bbox) || 1;
    cam.position.set(r * 1.4, r * 1.1, r * 1.6); cam.near = r / 100; cam.far = r * 50; cam.updateProjectionMatrix(); ctr.target.set(0, 0, 0);
    msg.textContent = `${name} yüklendi.`;
    estimate();
  };
  const ready = () => loadThree().catch(() => { msg.textContent = "3B görüntüleyici yüklenemedi; internet bağlantını kontrol et."; throw 0; });
  const read = (file) => {
    if (!/\.stl$/i.test(file.name)) { msg.textContent = "Önizlemede yalnızca STL dosyası okunuyor."; return; }
    if (file.size > 50 * 1024 * 1024) { msg.textContent = "Dosya 50 MB'tan büyük."; return; }
    msg.textContent = "Dosya okunuyor…";
    ready().then(() => file.arrayBuffer()).then((buf) => { try { show(new THREE.STLLoader().parse(buf), file.name); } catch (e) { msg.textContent = "Dosya okunamadı; geçerli bir STL olduğundan emin ol."; } });
  };
  const dz = $("#mdrop"), inp = $("#m-file");
  dz.onclick = () => inp.click();
  dz.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } };
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("over"); };
  dz.ondragleave = () => dz.classList.remove("over");
  dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("over"); if (e.dataTransfer.files[0]) read(e.dataTransfer.files[0]); };
  inp.onchange = () => inp.files[0] && read(inp.files[0]);
  $("#m-demo").onclick = () => ready().then(() => {
    // Örnek: 60 × 40 × 30 mm L tipi braket
    const a = new THREE.BoxGeometry(60, 6, 40).toNonIndexed(); a.translate(0, 3, 0);
    const b = new THREE.BoxGeometry(6, 30, 40).toNonIndexed(); b.translate(-27, 21, 0);
    const pos = new Float32Array(a.attributes.position.array.length + b.attributes.position.array.length);
    pos.set(a.attributes.position.array); pos.set(b.attributes.position.array, a.attributes.position.array.length);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    show(g, "ornek-braket.stl");
  });
  ["m-mat", "m-fill", "m-unit", "m-adet"].forEach((k) => $("#" + k).addEventListener("input", estimate));
}

/* ---------- teklif sayfası ---------- */
V.teklif = (no) => {
  const q = S.quotes.find((x) => x.no === no); if (!q) return notFound();
  const st = { NEW: "Teklif hazırlanıyor", OFFERED: "Teklifin hazır", PAID: "Ödendi, üretimde", REJECTED: "Reddedildi" }[q.status];
  return `<div class="wrap" style="max-width:820px;padding:24px 20px 48px">
  <div class="crumbs"><a href="#hesabim">Hesabım</a> / Teklif ${esc(q.no)}</div>
  <h1>${esc(q.kind)} · ${esc(q.no)}</h1><p><span class="pill ${q.status}">${st}</span></p>
  ${q.status === "NEW" ? `<div class="note green">Talebin alındı. En geç 24 saat içinde ${esc(q.contact === "WhatsApp" ? "WhatsApp'tan" : "e-postayla")} fiyat ileteceğiz.<br><span class="hint">Önizlemede teklifi sen verebilirsin: <a href="#yonetim">Yönetim panelini</a> aç.</span></div>` : ""}
  ${q.status === "OFFERED" ? `<div class="card" style="border-color:#f0a43a"><h3>Teklif: ${tl(q.offer)}</h3><p>Teslim: ${q.days} iş günü içinde kargoda. Teklif 7 gün geçerli.${q.offerNote ? `<br>Not: ${esc(q.offerNote)}` : ""}</p>
    ${q.proof ? `<p class="hint">İlk siparişlerde ölçüyü prova baskıyla teyit edip son baskıyı yapıyoruz.</p>` : ""}
    <p class="hint">Kişiye özel üretim olduğu için cayma hakkı kapsamında iade alınmaz; hatalı üründe ücretsiz yeniden basarız.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button id="q-ok">Kabul et ve sepete ekle</button><button class="sec" id="q-no">Reddet</button></div></div>` : ""}
  <div class="card" style="margin-top:18px"><h3>Talep</h3><div class="kv"><span>Açıklama</span><span>${esc(q.desc)}</span><span>Kullanım</span><span>${esc(q.usage)}</span><span>Ölçü</span><span>${esc(q.dims)}</span><span>Malzeme</span><span>${esc(q.mat)}</span><span>Adet</span><span>${q.qty}</span><span>Dosyalar</span><span>${q.photos.map(esc).join(", ")}</span>${q.est ? `<span>Tahmin</span><span>${tl(q.est[0])} – ${tl(q.est[1])}</span>` : ""}</div></div></div>`;
};
function bindTeklif(no) {
  const q = S.quotes.find((x) => x.no === no); if (!q) return;
  const ok = $("#q-ok"), nok = $("#q-no");
  if (ok) ok.onclick = () => {
    addToCart({ id: "q-" + q.no, quote: q.no, name: `${q.kind} (${q.no})`, price: q.offer, qty: 1, art: q.kind === "Fotoğraftan figür" ? "pot" : "latch", color: "#f0a43a", custom: true });
    location.hash = "sepet";
  };
  if (nok) nok.onclick = () => { q.status = "REJECTED"; save(); render(); };
}

/* ---------- hesabım ---------- */
V.hesabim = () => `<div class="wrap" style="padding-bottom:48px"><div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / Hesabım</div><h1>Hesabım</h1>
  <p class="hint">Önizlemede siparişler ve teklifler yalnızca bu tarayıcıda saklanır.</p>
  <h2 style="margin-top:20px">Siparişlerim</h2>
  ${S.orders.length ? `<div class="scroll"><table><thead><tr><th>No</th><th>Tarih</th><th>Tutar</th><th>Durum</th></tr></thead><tbody>${S.orders.map((o) => `<tr><td><a href="#siparis-${o.no}">${esc(o.no)}</a></td><td>${esc(o.date)}</td><td>${tl(o.total)}</td><td>${esc(o.status)}${o.track ? `<br><span class="hint">Takip: ${esc(o.track)}</span>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p>Henüz sipariş yok.</p>`}
  <h2 style="margin-top:28px">Tekliflerim</h2>
  ${S.quotes.length ? `<div class="scroll"><table><thead><tr><th>No</th><th>Tür</th><th>Tarih</th><th>Durum</th></tr></thead><tbody>${S.quotes.map((q) => `<tr><td><a href="#teklif-${q.no}">${esc(q.no)}</a></td><td>${esc(q.kind)}</td><td>${esc(q.date)}</td><td><span class="pill ${q.status}">${{ NEW: "Bekliyor", OFFERED: "Teklif hazır", PAID: "Ödendi", REJECTED: "Reddedildi" }[q.status]}</span></td></tr>`).join("")}</tbody></table></div>` : `<p>Henüz teklif yok. <a href="#parcani-yaptir">Parçanı yaptır</a></p>`}
  <p style="margin-top:28px"><button class="sec" id="reset">Önizleme verisini sıfırla</button></p></div>`;
function bindHesabim() { const r = $("#reset"); if (r) r.onclick = () => { S = blank(); save(); render(); toast("Önizleme verisi sıfırlandı"); }; }

/* ---------- yönetim ---------- */
const OSTEPS = ["Ödendi (deneme)", "Üretimde", "Kargoda", "Teslim edildi"];
V.yonetim = () => {
  const newQ = S.quotes.filter((q) => q.status === "NEW");
  const prod = S.orders.filter((o) => o.status !== "Teslim edildi");
  return `<div class="wrap" style="padding-bottom:48px"><div class="crumbs">Yönetim paneli</div><h1>Bugün</h1>
  <p class="hint">Bu ekranı yalnızca işletme görür. Tanıtım sürümünde giriş yok; gerçek sitede parolayla korunur.</p>
  <div class="grid g3" style="margin:18px 0 28px">
    <div class="card"><div class="hint">Yanıt bekleyen teklif</div><div class="est">${newQ.length}</div></div>
    <div class="card"><div class="hint">Üretim ve kargo bekleyen sipariş</div><div class="est">${prod.length}</div></div>
    <div class="card"><div class="hint">Bu ayki ciro (deneme)</div><div class="est">${tl(S.orders.reduce((a, o) => a + o.total, 0))}</div></div>
  </div>
  <h2>Teklif talepleri</h2>
  ${S.quotes.length ? S.quotes.map((q) => `<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>${esc(q.no)} · ${esc(q.kind)}</h3><span class="pill ${q.status}">${{ NEW: "Yeni", OFFERED: "Teklif verildi", PAID: "Ödendi", REJECTED: "Reddedildi" }[q.status]}</span></div>
    <div class="kv"><span>Müşteri</span><span>${esc(q.name || "-")} · ${esc(q.mail)} ${q.tel ? "· " + esc(q.tel) : ""} (${esc(q.contact)})</span><span>Talep</span><span>${esc(q.desc)}</span><span>Ölçü</span><span>${esc(q.dims)}</span><span>Malzeme</span><span>${esc(q.mat)}${q.heat ? " · " + esc(q.heat) : ""}</span><span>Dosyalar</span><span>${q.photos.map(esc).join(", ")}</span>${q.est ? `<span>Site tahmini</span><span>${tl(q.est[0])} – ${tl(q.est[1])}</span>` : ""}</div>
    ${q.status === "NEW" ? `<div class="row2" style="margin-top:14px"><div class="field"><label for="of-p-${q.no}">Fiyat (TL, KDV dahil)</label><input id="of-p-${q.no}" type="number" min="150" value="${q.suggested ? q.suggested / 100 : q.est ? Math.round((q.est[0] + q.est[1]) / 200) : 450}"></div><div class="field"><label for="of-d-${q.no}">Teslim (iş günü)</label><input id="of-d-${q.no}" type="number" min="1" value="5"></div></div>
      <div class="field"><label for="of-n-${q.no}">Müşteriye not</label><input id="of-n-${q.no}" placeholder="Örnek: PETG ile basılacak, renk siyah."></div>
      <label class="check"><input type="checkbox" id="of-pr-${q.no}" checked> Prova baskısı gerekli (ilk 20 sipariş)</label>
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button data-offer="${q.no}">Teklifi gönder</button><button class="sec" data-rej="${q.no}">Reddet</button>${q.contact === "WhatsApp" ? `<span class="hint" style="align-self:center">Gerçek sitede "WhatsApp'ta gönder" düğmesi hazır mesajı açar.</span>` : ""}</div>` : ""}
  </div>`).join("") : `<p>Henüz teklif talebi yok. Siteden <a href="#parcani-yaptir">parça yaptırma</a> formunu doldurunca burada görünür.</p>`}
  <h2 style="margin-top:28px">Siparişler</h2>
  ${S.orders.length ? `<div class="scroll"><table><thead><tr><th>No</th><th>Müşteri</th><th>Ürünler</th><th>Tutar</th><th>Durum</th></tr></thead><tbody>${S.orders.map((o, i) => `<tr><td>${esc(o.no)}<br><span class="hint">${esc(o.date)}</span></td><td>${esc(o.name)}<br><span class="hint">${esc(o.city)}</span></td><td>${o.items.map((x) => esc(x.name) + " × " + x.qty).join("<br>")}</td><td>${tl(o.total)}</td>
    <td>${esc(o.status)}${OSTEPS.indexOf(o.status) < 3 ? `<br><button class="sec" data-adv="${i}" style="margin-top:6px;min-height:36px;padding:6px 12px">${["Üretime al", "Kargoya ver", "Teslim edildi"][OSTEPS.indexOf(o.status)]}</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p>Henüz sipariş yok.</p>`}
  <h2 style="margin-top:28px">Fiyat hesaplayıcı</h2>
  <div class="card"><p class="hint">İş planındaki formül: malzeme + makine saati + paket, en az 2,5 katı, en az 150 TL. Elektrik ve makine değerlerini kendi faturanla güncelleyeceğiz.</p>
  <div class="row2"><div class="field"><label for="fc-g">Gram</label><input id="fc-g" type="number" value="60"></div><div class="field"><label for="fc-h">Baskı saati</label><input id="fc-h" type="number" step="0.1" value="3"></div></div>
  <div class="row2"><div class="field"><label for="fc-t">Tasarım saati</label><input id="fc-t" type="number" step="0.5" value="1"></div><div class="field"><label for="fc-tu">Tasarım saat ücreti (TL)</label><input id="fc-tu" type="number" value="150"></div></div>
  <div id="fc-out" class="est"></div></div></div>`;
};
function bindYonetim() {
  $$("[data-offer]").forEach((b) => b.onclick = () => {
    const no = b.dataset.offer, q = S.quotes.find((x) => x.no === no);
    const p = Math.round(+$(`#of-p-${no}`).value * 100);
    if (!(p >= 15000)) { toast("Fiyat en az 150 TL olmalı"); return; }
    Object.assign(q, { offer: p, days: +$(`#of-d-${no}`).value || 5, offerNote: $(`#of-n-${no}`).value.trim(), proof: $(`#of-pr-${no}`).checked, status: "OFFERED" });
    save(); toast("Teklif müşteriye gönderildi (önizleme)"); render();
  });
  $$("[data-rej]").forEach((b) => b.onclick = () => { S.quotes.find((x) => x.no === b.dataset.rej).status = "REJECTED"; save(); render(); });
  $$("[data-adv]").forEach((b) => b.onclick = () => {
    const o = S.orders[+b.dataset.adv]; const i = OSTEPS.indexOf(o.status);
    o.status = OSTEPS[i + 1]; if (o.status === "Kargoda") o.track = "KRG" + Math.floor(1e8 + Math.random() * 9e8);
    save(); render();
  });
  const calc = () => {
    const g = +$("#fc-g").value || 0, h = +$("#fc-h").value || 0, t = +$("#fc-t").value || 0, tu = +$("#fc-tu").value || 0;
    const base = g * PRM.tlPerG + h * PRM.machine + PRM.pack;
    const price = Math.max(150, Math.round((base * 2.5 + t * tu) / 10) * 10);
    $("#fc-out").innerHTML = `Önerilen fiyat: ${price.toLocaleString("tr-TR")} TL <span class="hint" style="font-size:15px;font-weight:400">(maliyet ${Math.round(base).toLocaleString("tr-TR")} TL + tasarım)</span>`;
  };
  ["fc-g", "fc-h", "fc-t", "fc-tu"].forEach((k) => $("#" + k).addEventListener("input", calc)); calc();
}

/* ---------- yasal ---------- */
const LEGAL = {
  iade: ["İade ve cayma koşulları", `<p><strong>Hazır ürünler:</strong> Ürünü teslim aldığınız günden itibaren 14 gün içinde gerekçe göstermeden iade edebilirsiniz. Hesabım sayfasından ya da e-postayla bildirin, 10 gün içinde ürünü geri gönderin. Ödemeniz, bildiriminiz bize ulaştıktan sonra en geç 14 gün içinde kartınıza iade edilir.</p>
    <p><strong>Kişiye özel ürünler:</strong> Ölçüne göre çizip bastığımız parçalar, fotoğraftan figürler ve gönderdiğin dosyadan basılan ürünler sana özel üretildiği için cayma hakkı kapsamında iade alınmaz.</p>
    <p><strong>Hatalı ürün:</strong> Hangi ürün olursa olsun, kırık, hatalı ya da teklifteki ölçü payının dışındaysa ücretsiz yeniden basım, değişim ya da para iadesi hakkın var.</p>`],
  kvkk: ["KVKK aydınlatma metni", `<p>Ad, iletişim ve adres bilgilerini siparişini almak, üretmek ve teslim etmek için; fatura bilgilerini yasal yükümlülüklerimiz için işliyoruz. Gönderdiğiniz fotoğraf ve dosyalar yalnızca teklif ve sipariş için kullanılır; teklif kapandıktan 180 gün sonra silinir. Kart bilgileriniz bize gelmez, ödeme kuruluşu tarafından işlenir. Verileriniz yurt dışına aktarılmaz.</p><p>Verilerine erişme, düzeltilmesini ve silinmesini isteme hakların var; Hesabım sayfasından ya da e-postayla başvurabilirsin.</p>`],
  cerez: ["Çerez politikası", `<p>Sitede yalnızca sitenin çalışması için zorunlu çerezler kullanılır: giriş oturumu, sepet ve güvenlik. Reklam ve izleme çerezi kullanılmaz.</p>`]
};
V.yasal = (k) => {
  const d = LEGAL[k]; if (!d) return notFound();
  return `<div class="wrap" style="max-width:820px;padding:24px 20px 48px"><div class="crumbs"><a href="#anasayfa">Ana sayfa</a> / ${d[0]}</div><h1>${d[0]}</h1><div class="note">Taslak metin; yayından önce avukat tarafından gözden geçirilecek.</div>${d[1]}</div>`;
};

function notFound() { return `<div class="wrap" style="padding:48px 20px"><h1>Sayfa bulunamadı</h1><a class="btn" href="#anasayfa">Ana sayfaya dön</a></div>`; }

/* ---------- yönlendirme ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "anasayfa";
  const pre = (p) => h.startsWith(p) ? h.slice(p.length) : null;
  let html, bind = () => {}, nav = h;
  if (h === "anasayfa" || h === "sss") { html = V.anasayfa(); }
  else if (h === "urunler") { html = V.urunler(); }
  else if (pre("ara-") !== null) { html = V.urunler(null, pre("ara-")); nav = "urunler"; }
  else if (pre("kategori-") !== null) { html = V.urunler(pre("kategori-")); nav = "urunler"; }
  else if (pre("urun-") !== null) { const s = pre("urun-"); html = V.urun(s); bind = () => bindUrun(s); nav = "urunler"; }
  else if (h === "sepet") { html = V.sepet(); bind = bindSepet; }
  else if (h === "odeme") { html = V.odeme(); bind = S.cart.length ? bindOdeme : bindSepet; nav = "sepet"; }
  else if (pre("siparis-") !== null) { html = V.siparis(pre("siparis-")); nav = "hesabim"; }
  else if (h === "parcani-yaptir") { html = V["parcani-yaptir"](); bind = bindParca; }
  else if (h === "fotograftan-figur") { html = V["fotograftan-figur"](); bind = bindFigur; }
  else if (h === "model-yukle") { html = V["model-yukle"](); bind = bindModel; }
  else if (pre("teklif-") !== null) { const n = pre("teklif-"); html = V.teklif(n); bind = () => bindTeklif(n); nav = "hesabim"; }
  else if (h === "hesabim") { html = V.hesabim(); bind = bindHesabim; }
  else if (h === "yonetim") { html = V.yonetim(); bind = bindYonetim; }
  else if (pre("yasal-") !== null) { html = V.yasal(pre("yasal-")); }
  else html = notFound();
  return { html, bind, nav, h };
}
let lastH = null;
let hero = null;
function mountHero() {
  const canvas = $("#x2d"); if (!canvas || !window.createPrinterHero) return;
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  loadThree().then(() => {
    if (!canvas.isConnected || hero) return;
    const bar = $("#simBar"), lay = $("#simLayer");
    try {
      hero = createPrinterHero(THREE, canvas, {
        RoomEnvironment: THREE.RoomEnvironment, OrbitControls: THREE.OrbitControls, reducedMotion: reduced,
        onProgress: (p) => { if (bar) bar.style.width = (p.pct * 100).toFixed(1) + "%"; if (lay) lay.textContent = `${p.layer} / ${p.total}`; }
      });
      requestAnimationFrame(() => $("#stage")?.classList.add("ready"));
    } catch (e) { hero = null; }
  }).catch(() => {});
}
let revealIO = null;
function reveals(root) {
  const els = $$(".reveal", root);
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  revealIO = revealIO || new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => revealIO.observe(e));
}
function render() {
  const r = route();
  if (hero) { hero.dispose(); hero = null; }
  app.innerHTML = r.html;
  $$("nav.main a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + r.nav));
  restoreDrafts(app);
  r.bind();
  reveals(app);
  if (r.h === "anasayfa" || r.h === "sss") mountHero();
  if (r.h !== lastH) { if (r.h === "sss") $("#sss")?.scrollIntoView(); else window.scrollTo(0, 0); }
  lastH = r.h;
  $("#mainNav").classList.remove("open"); $("#menuT").setAttribute("aria-expanded", "false");
}
function restoreDrafts(root) {
  $$("[data-k]", root).forEach((el) => {
    if (!(el.id in S.drafts)) return;
    if (el.type === "checkbox") el.checked = !!S.drafts[el.id]; else el.value = S.drafts[el.id];
  });
}
document.addEventListener("input", (e) => {
  const el = e.target; if (!el.matches || !el.matches("[data-k]") || !el.id) return;
  S.drafts[el.id] = el.type === "checkbox" ? el.checked : el.value; save();
});
document.addEventListener("change", (e) => { const el = e.target; if (el.matches && el.matches("[data-k]") && el.id) { S.drafts[el.id] = el.type === "checkbox" ? el.checked : el.value; save(); } });
addEventListener("hashchange", () => { if (!location.hash.startsWith("#parcani")) pstep = Math.min(pstep, 4); render(); });
document.querySelectorAll("form.search").forEach((f) => f.onsubmit = (e) => { e.preventDefault(); const v = f.q.value.trim(); location.hash = v ? "#ara-" + encodeURIComponent(v) : "#urunler"; f.q.blur(); });
$("#menuT").onclick = () => { const n = $("#mainNav"); n.classList.toggle("open"); $("#menuT").setAttribute("aria-expanded", n.classList.contains("open")); };
$("#brand").textContent = SITE.brand;
$("#wa").textContent = SITE.whatsapp;

const start = (d) => { load(d && d.state ? d.state : null); if (d && typeof d.pstep === "number") pstep = d.pstep; updateBadge(); render(); };
start({});
}

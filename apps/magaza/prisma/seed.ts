import { PrismaClient, type Material } from "../src/generated/prisma";

const db = new PrismaClient();

const categories = [
  { slug: "ev", name: "Ev ve mutfak", description: "Kırılan kulp, askı, tutucu ve yedek parçalar.", sortOrder: 1 },
  { slug: "arac-ici", name: "Araç içi", description: "Trim klipsi, kapak ve tutucular. Sıcak araç içi için PETG ve ASA ile basılır.", sortOrder: 2 },
  { slug: "duzenleyici", name: "Düzenleyiciler", description: "Çekmece, masa ve alet düzenleyicileri.", sortOrder: 3 },
  { slug: "hediye", name: "Hediye ve dekor", description: "İsimlik, saksı ve figürler.", sortOrder: 4 },
  { slug: "av-atis", name: "Av ve atış aksesuarları", description: "Dürbün aparatı, tutucu ve bakım ürünleri. Silah veya silah parçası değildir.", sortOrder: 5, featureFlag: "huntingAccessories" },
];

type P = { slug: string; cat: string; name: string; price: number; mat: Material; days: number; art: string; color: string; desc: string; size: string; featured?: boolean; custom?: boolean; loadBearing?: boolean; accessory?: string };

const products: P[] = [
  { slug: "dolap-kulpu", cat: "ev", name: "Mutfak dolabı kulpu (2'li)", price: 18000, mat: "PETG", days: 3, art: "handle", color: "#3d7be0", desc: "Kırılan ya da eksik dolap kulplarının yerine. Standart 96 mm vida aralığı, vidaları pakette.", size: "112 × 22 × 28 mm", featured: true },
  { slug: "camasir-makinesi-kapak-mandali", cat: "ev", name: "Çamaşır makinesi kapak mandalı", price: 22000, mat: "PETG", days: 3, art: "latch", color: "#5b6470", desc: "Kırılan kapak mandalı için yedek. Sipariş notuna makinenizin marka ve modelini yazın; ölçüyü teyit edip basıyoruz.", size: "Modele göre", custom: true },
  { slug: "duvar-askisi", cat: "ev", name: "Duvar askısı, 3'lü", price: 15000, mat: "PLA", days: 2, art: "hook", color: "#12b886", desc: "Anahtar, havlu ve çanta için sade duvar askısı. Vida ve dübel pakette.", size: "60 × 40 × 35 mm" },
  { slug: "trim-klipsi", cat: "arac-ici", name: "Kapı döşeme klipsi (10'lu)", price: 15000, mat: "PETG", days: 2, art: "clip", color: "#1b1f24", desc: "Kapı ve bagaj döşemeleri için yaygın klips tipi. Aracınızın modelini yazın, uygun ölçüyü gönderelim.", size: "Ø 8 mm gövde", featured: true },
  { slug: "telefon-tutucu", cat: "arac-ici", name: "Havalandırma telefon tutucu", price: 32000, mat: "ASA", days: 3, art: "phone", color: "#2a2f36", desc: "Havalandırma ızgarasına takılır, 6,7 inçe kadar telefonları tutar. Güneşe dayanıklı ASA.", size: "90 × 70 × 45 mm", featured: true },
  { slug: "bardak-tutucu", cat: "arac-ici", name: "Bardak tutucu adaptörü", price: 26000, mat: "PETG", days: 3, art: "cup", color: "#3d4651", desc: "Geniş termos ve şişeleri araç bardaklığına oturtan adaptör.", size: "Ø 72–95 mm" },
  { slug: "cekmece-duzenleyici", cat: "duzenleyici", name: "Çekmece düzenleyici seti", price: 38000, mat: "PLA", days: 4, art: "tray", color: "#f0a43a", desc: "Birbirine geçen 6 parça. Çatal-bıçak, kalem ya da küçük alet için.", size: "Parça başı 80–160 mm", featured: true },
  { slug: "alet-askisi", cat: "duzenleyici", name: "Atölye alet askısı", price: 29000, mat: "PETG", days: 3, art: "pegs", color: "#1f6feb", desc: "Delikli pano için tornavida, pense ve anahtar askısı seti.", size: "8 parça" },
  { slug: "isimlik", cat: "hediye", name: "Kişiye özel masa isimliği", price: 24000, mat: "PLA", days: 4, art: "name", color: "#7a5af8", desc: "İstediğiniz yazı ve renkte iki renkli isimlik. Yazıyı sipariş notuna yazın.", size: "180 × 45 × 40 mm", custom: true },
  { slug: "geometrik-saksi", cat: "hediye", name: "Geometrik saksı", price: 21000, mat: "PLA", days: 3, art: "pot", color: "#12b886", desc: "Sukulent ve kaktüsler için drenaj delikli saksı.", size: "Ø 90 mm", featured: true },
  { slug: "durbun-halka-adaptoru", cat: "av-atis", name: "Dürbün halka adaptörü", price: 45000, mat: "PA_CF", days: 5, art: "rings", color: "#3a3f2f", desc: "Dürbünün montaj halkasına oturan ara parça. Karbon takviyeli naylon.", size: "25,4 / 30 mm", loadBearing: true, accessory: "Dürbün montaj adaptörü ve halka aparatı" },
  { slug: "lens-kapagi", cat: "av-atis", name: "Dürbün lens kapağı (çift)", price: 19000, mat: "TPU", days: 3, art: "cap", color: "#4a5a3c", desc: "Esnek TPU ile basılan ön ve arka lens kapağı. Çapınızı sipariş notuna yazın.", size: "38–56 mm", custom: true, accessory: "Dürbün ve lens kapağı" },
  { slug: "temizlik-sehpasi", cat: "av-atis", name: "Bakım ve temizlik sehpası", price: 52000, mat: "PETG", days: 5, art: "cradle", color: "#6b5a3a", desc: "Bakım sırasında tüfeği sabit tutan katlanır sehpa. Kaymaz TPU pedli.", size: "320 × 90 × 140 mm", accessory: "Temizlik ve bakım sehpası" },
];

async function main() {
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, create: c, update: c });
  }
  const cats = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  for (const p of products) {
    const data = {
      slug: p.slug, name: p.name, description: p.desc, categoryId: cats[p.cat]!, priceKurus: p.price, material: p.mat, sizeText: p.size,
      leadTimeDays: p.days, isFeatured: !!p.featured, isCustomMade: !!p.custom, isLoadBearing: !!p.loadBearing, allowedAccessoryType: p.accessory ?? null,
      // Örnek ürün: yük taşıyan parçalar atış testi yapılmadan satışa açılamaz
      isActive: !p.loadBearing,
      licenseNote: "Örnek ürün: model işletme tarafından çizilecek.", art: p.art, color: p.color,
    };
    await db.product.upsert({ where: { slug: p.slug }, create: data, update: data });
  }
  console.log(`${categories.length} kategori, ${products.length} ürün hazır.`);
}

main().finally(() => db.$disconnect());

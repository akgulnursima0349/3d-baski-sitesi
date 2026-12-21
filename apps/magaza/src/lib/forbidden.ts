/**
 * 6136 sayılı Kanun kapsamındaki silah parçalarına ve iş planında "basılmaz" denen ürünlere
 * işaret eden kelimeler. Yönetim panelinde ürün adı ve açıklamasında geçerse kayıt reddedilir.
 */
const WORDS = [
  "namlu", "sürgü", "surgu", "gövde kapağı", "çerçeve (silah", "silindir (silah", "mekanizma başı", "çıkarıcı", "tırnak (silah",
  "ateşleme iğnesi", "iğne yayı", "şarjör", "sarjor", "magazin", "susturucu", "ses azaltıcı", "silencer", "suppressor",
  "tetik", "trigger", "lazer nişangah", "lazer nisangah", "hedef noktalayıcı", "kabza", "dipçik", "mermi", "fişek kovanı",
];

const norm = (s: string) => s.toLocaleLowerCase("tr-TR");

export function findForbidden(text: string): string[] {
  const t = norm(text);
  return WORDS.filter((w) => t.includes(norm(w)));
}

/** İş planındaki satılabilir av-atış aksesuar türleri */
export const ALLOWED_ACCESSORY_TYPES = [
  "Dürbün montaj adaptörü ve halka aparatı",
  "Dürbün ve lens kapağı",
  "Duvar ve dolap tutucusu",
  "Temizlik ve bakım sehpası",
  "Fişek ve malzeme düzenleyicisi",
  "Hedef standı",
  "Taşıma çantası iç bölmesi",
] as const;

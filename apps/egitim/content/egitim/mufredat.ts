/**
 * Müfredat. İlk 3 ay iş planından (isReady: true). 4–12. aylar okul öncesi ve özel eğitim
 * öğretmeni onayına gidecek taslaklardır (isReady: false); onaylanmadan satılmaz.
 */
export interface MonthPlan { theme: string; contents: string; skills: string[]; isReady: boolean }
export interface AgePlan { slug: string; name: string; minMonths: number; maxMonths: number; color: string; months: MonthPlan[] }

const m = (theme: string, contents: string, skills: string[], isReady = false): MonthPlan => ({ theme, contents, skills, isReady });

export const CURRICULUM: AgePlan[] = [
  { slug: "3-yas", name: "3 yaş", minMonths: 36, maxMonths: 47, color: "#e9a23b", months: [
    m("Hayvanlar", "Büyük parçalı çiftlik hayvanı yapbozu, siluet eşleştirme tahtası", ["Eşleştirme", "İnce motor"], true),
    m("Renkler ve şekiller", "Geometrik şekil yerleştirme tahtası", ["Şekil tanıma", "Renk adlandırma"], true),
    m("Meyve ve sebzeler", "Yarım ile bütünü eşleştirme parçaları", ["Parça-bütün ilişkisi"], true),
    m("Vücudumuz", "Yüz parçaları yerleştirme tahtası", ["Vücut bölümleri"]),
    m("Evimizdeki eşyalar", "Oda ve eşya eşleştirme kartları", ["Sınıflama"]),
    m("Duygular", "Yüz ifadesi değiştirme diski", ["Duygu tanıma"]),
    m("Giysiler", "Mevsime göre giydirme seti", ["Günlük yaşam"]),
    m("Büyük ve küçük", "Boy sıralama kuleleri", ["Karşılaştırma"]),
    m("Sayılar 1 ila 3", "Miktar tepsisi", ["Sayı kavramı"]),
    m("Taşıtlar", "Taşıt siluetleri", ["Sınıflama"]),
    m("Doğa", "Yaprak ve böcek dokulu kartlar", ["Dokunsal ayırt etme"]),
    m("Yıl sonu tekrarı", "Karışık eşleştirme kutusu", ["Tekrar"]),
  ] },
  { slug: "4-yas", name: "4 yaş", minMonths: 48, maxMonths: 59, color: "#4f9a87", months: [
    m("Taşıtlar", "Taşıt siluetleri ve ses kartları", ["Sınıflama", "Dil"], true),
    m("Sayılar 1 ila 5", "Sayı ve miktar eşleme blokları", ["Sayı-miktar"], true),
    m("Mevsimler", "Mevsim ağacı ve takılan yaprak, kar, meyve parçaları", ["Zaman kavramı"], true),
    m("Meslekler", "Meslek ve araç eşleştirme", ["Sosyal bilgi"]),
    m("Örüntüler", "Renkli boncuk örüntü kartları", ["Örüntü"]),
    m("Hayvanların evleri", "Hayvan ve yuva eşleştirme", ["Eşleştirme"]),
    m("Zıt kavramlar", "Açık-kapalı, dolu-boş parçaları", ["Kavram"]),
    m("Trafik", "Trafik ışığı ve işaret seti", ["Güvenlik"]),
    m("Geometrik şekiller", "Şekil yapı blokları", ["Geometri"]),
    m("Su ve hava", "Yüzen-batan parçalar", ["Deney"]),
    m("Sayılar tekrar", "Toplama tepsisi", ["Sayı"]),
    m("Yıl sonu tekrarı", "Karışık kutu", ["Tekrar"]),
  ] },
  { slug: "5-yas", name: "5 yaş", minMonths: 60, maxMonths: 71, color: "#7a6bd6", months: [
    m("Sayılar 1 ila 10", "Sayı tepsisi ve sayma boncukları", ["Sayı"], true),
    m("Mutfak aletleri", "Minyatür mutfak aletleri ve gölge kartları", ["Günlük yaşam", "Görsel ayırt etme"], true),
    m("Ön okuma", "Harf şekli kalıpları ve parmakla izleme plakaları", ["Ön okuma", "İnce motor"], true),
    m("Saat", "Akrep-yelkovan saat seti", ["Zaman"]),
    m("Para", "Bozuk para ve kumbara seti", ["Sayı"]),
    m("Haritalar", "Mahalle yapbozu", ["Uzamsal düşünme"]),
    m("Ölçme", "Standart olmayan ölçü blokları", ["Ölçme"]),
    m("Simetri", "Ayna simetri kartları", ["Geometri"]),
    m("Uzay", "Gezegen sıralama seti", ["Bilim"]),
    m("Ön yazma", "Çizgi izleme plakaları", ["İnce motor"]),
    m("Kesirler giriş", "Yarım-çeyrek pasta", ["Parça-bütün"]),
    m("Okula hazırlık", "Karışık kutu", ["Tekrar"]),
  ] },
  { slug: "1-sinif", name: "1. sınıf", minMonths: 72, maxMonths: 95, color: "#d4574a", months: [
    m("Ses-harf küpleri 1", "1. grup sesler: e, l, a, k, i, n", ["İlk okuma-yazma"], true),
    m("Hece ve kelime küpleri", "1. ve 2. grup sesler ile hece kurma", ["Hece"], true),
    m("Onluk bloklar", "Onluk bloklar ve toplama küpleri", ["Toplama"], true),
    m("Ses-harf küpleri 2", "2. grup: o, m, u, t, ü, y", ["İlk okuma-yazma"]),
    m("Ses-harf küpleri 3", "3. grup: ö, r, ı, d, s, b", ["İlk okuma-yazma"]),
    m("Çıkarma", "Çıkarma kuleleri", ["Çıkarma"]),
    m("Ses-harf küpleri 4", "4. grup: z, ç, g, ş, c, p", ["İlk okuma-yazma"]),
    m("Geometrik cisimler", "Küp, silindir, koni modelleri", ["Geometri"]),
    m("Ses-harf küpleri 5", "5. grup: h, ğ, v, f, j", ["İlk okuma-yazma"]),
    m("Uzunluk ölçme", "Cetvel ve ölçü çubukları", ["Ölçme"]),
    m("Cümle kurma", "Kelime küpleriyle cümle", ["Okuma"]),
    m("Yıl sonu tekrarı", "Karışık kutu", ["Tekrar"]),
  ] },
];

/** İhtiyaç etiketleri tanı değil, materyal tercihidir. */
export const NEED_TAGS = [
  { slug: "buyuk-parca", name: "Büyük parça", description: "Parçalar daha büyük ve kolay tutulur basılır." },
  { slug: "dokunsal-yuzey", name: "Dokunsal yüzey", description: "Şekiller kabartmalı ve dokulu yüzeyle basılır." },
  { slug: "az-uyaran", name: "Az görsel uyaran", description: "Daha az renk ve sade desen kullanılır." },
  { slug: "ince-motor", name: "İnce motor desteği", description: "Tutma kulpu ve geniş yuvalar eklenir." },
  { slug: "sekil-zemin", name: "Şekil-zemin çalışması", description: "Kutuya şekil-zemin plakaları eklenir." },
  { slug: "gorsel-ayirt", name: "Görsel ayırt etme", description: "Kutuya aynı-farklı nesne setleri eklenir." },
];

export const PLANS = [
  { slug: "aylik", name: "Aylık", interval: "MONTHLY" as const, priceKurus: 129000 },
  { slug: "yillik", name: "Yıllık", interval: "YEARLY" as const, priceKurus: 1290000 },
];

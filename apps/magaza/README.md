# Mağaza (genel 3D baskı satış sitesi)

Next.js 16 (App Router), PostgreSQL ve Prisma ile yazılmış satış sitesi.

## Özellikler

- Girişte atölyedeki iki nozullu yazıcının koddan üretilmiş 3B modeli ve iki renkli baskı animasyonu (three.js; WebGL yoksa çizim gösterilir, hareket azaltma tercihine uyar)
- Katalog, kategori ve ürün sayfaları (yapılandırılmış veri ile)
- Çerez tabanlı sepet, asgari sipariş tutarı ve ücretsiz kargo eşiği
- Ön bilgilendirme formu ve mesafeli satış sözleşmesi onayı (sürümüyle kaydedilir)
- Ödeme sağlayıcı arayüzü; ilk aşamada **deneme ödemesi** (gerçek para çekilmez)
- Parçanı yaptır: adımlı form, 3–8 fotoğraf, EXIF temizliği, araç içi güvenlik sınırı
- Fotoğraftan figür: boy seçimi, kişi figüründe izin beyanı
- Model yükle, fiyat al: STL/3MF önizleme (three.js), Web Worker ile hacim hesabı, sunucuda STL'nin yeniden hesaplanması
- Teklif yaşam döngüsü: müşteri bağlantısı (gizli anahtar ile), kabul et ve sepete ekle, reddet, süre aşımı
- Yönetim paneli: teklifler, teklif verme, WhatsApp mesajı, siparişlerin durum akışı, ürün yönetimi
- Av ve atış aksesuarları kategorisi bayrakla kapalı; izinli tür listesi, yasaklı kelime filtresi, yük taşıyan parçalarda atış testi zorunluluğu

## Kurulum

```bash
cp .env.example .env          # değerleri doldurun
pnpm install
pnpm --filter magaza db:migrate:dev
pnpm --filter magaza db:seed
pnpm --filter magaza admin:hash "en-az-12-karakterlik-parola"   # çıktıyı .env'ye ekleyin
pnpm --filter magaza dev       # http://localhost:3000
```

Yönetim paneli: `/yonetim`

## Notlar

- Para değerleri her yerde kuruş cinsinden tam sayıdır.
- Prisma istemcisi her uygulamada `src/generated/prisma` altına üretilir (iki uygulamanın istemcisi birbirini ezmesin diye); `pnpm install` sonrası kendiliğinden oluşur.
- Müşteri dosyaları `UPLOAD_DIR` altında saklanır ve yalnızca yönetim oturumuyla okunur.
- Yasal metinler `content/yasal/` altındaki taslaklardır; yayından önce hukuki inceleme gerekir.

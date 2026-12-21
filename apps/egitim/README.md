# Eğitim (aylık eğitim materyali aboneliği)

Next.js 16 (App Router), PostgreSQL ve Prisma ile yazılmış abonelik sitesi.

## Özellikler

- Yaş grupları ve 12 aylık müfredat (`content/egitim/mufredat.ts`); onaylanmamış aylar taslak olarak gösterilir
- Özel eğitim katmanı: tanı değil, materyal tercihi (ihtiyaç etiketi). Tanı, rapor, sağlık bilgisi, gerçek ad ve fotoğraf alanı yoktur
- E-posta ile tek kullanımlık kodla giriş (parola yok)
- Abonelik sihirbazı: çocuk profili, tercihler, plan, adres, ön bilgilendirme ve abonelik sözleşmesi onayı
- Abonelik modu: `off`, `pilot` (yalnız davet koduyla), `public`
- Satış kapısı: yaş grubunun ilk 3 kutusu öğretmen onaylı ve uygunluk belgeli değilse abonelik başlatılamaz
- Deneme ödemesi (gerçek para çekilmez); iyzico abonelik entegrasyonu son adımda
- Hesabım: sıradaki kutular, tek tıkla iptal
- Yönetim: üretim listesi (yaş grubu ve uyarlamaya göre), kargo takip girişi, satış kapısı durumu, pilot davet kodları, bekleme listesi

## Kurulum

```bash
cp .env.example .env
pnpm install
pnpm --filter egitim db:migrate:dev
pnpm --filter egitim db:seed
pnpm --filter egitim admin:hash "en-az-12-karakterlik-parola"
pnpm --filter egitim dev      # http://localhost:3001
```

SMTP tanımlı değilse giriş kodları geliştirme ortamında sunucu günlüğüne yazılır.
- Prisma istemcisi `src/generated/prisma` altına üretilir; `pnpm install` sonrası kendiliğinden oluşur.

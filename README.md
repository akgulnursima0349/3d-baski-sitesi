# 3D Baskı Siteleri

Sivas'ta 3D baskı ile üretim yapan işletmenin iki web sitesi, tek bir monorepo içinde:

| Uygulama | Klasör | Açıklama |
|---|---|---|
| Mağaza | `apps/magaza` | Hazır ürün kataloğu, fotoğrafla parça yaptırma, fotoğraftan figür, STL yükleyip tahmini fiyat alma |
| Eğitim | `apps/egitim` | Yaşa ve ihtiyaca göre aylık 3D baskı eğitim materyali aboneliği |

Ortak paketler:

| Paket | İçerik |
|---|---|
| `packages/core` | Para (kuruş) yardımcıları, model hacim ve fiyat tahmini, durum makineleri |
| `packages/config` | Ortak TypeScript ayarları |

## Tanıtım sürümü

Mağazanın veritabanı gerektirmeyen tanıtım sürümü `gh-pages` dalındadır ve GitHub Pages ile yayınlanır: https://akgulnursima0349.github.io/3d-baski-sitesi/

## Gereksinimler

- Node.js 22+
- pnpm 10+
- PostgreSQL 16

## Kurulum

```bash
pnpm install
pnpm test
```

Her uygulamanın kendi `.env.example` dosyası ve kurulum notları kendi klasöründedir.

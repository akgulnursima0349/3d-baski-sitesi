---
title: Ön Bilgilendirme Formu
version: 2026-12-21
status: TASLAK – avukat onayı bekliyor
---

> TASLAK. Bu metin 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği'ne göre hazırlanmış bir şablondur; hukuki görüş değildir. Yayından önce avukat tarafından gözden geçirilmelidir. `{{...}}` alanları site tarafından sipariş anında doldurulur.

# Ön Bilgilendirme Formu

## 1. Satıcı bilgileri

- Unvan: {{SATICI_UNVAN}}
- Adres: {{SATICI_ADRES}}
- Telefon: {{TELEFON}} · E-posta: {{EPOSTA}} · KEP: {{KEP}}
- Vergi dairesi / no: {{VERGI_DAIRESI}} / {{VKN}}

## 2. Alıcı bilgileri

Ad soyad: {{ALICI_AD}} · Teslimat adresi: {{TESLIMAT_ADRESI}} · Telefon: {{ALICI_TELEFON}} · E-posta: {{ALICI_EPOSTA}}

## 3. Sözleşme konusu mal ve hizmetler

{{SEPET_TABLOSU}} <!-- ürün adı, temel nitelikleri (malzeme, renk, ölçü), adet, KDV dahil birim fiyat, toplam; kişiye özel üretim kalemleri "Kişiye özel üretim" etiketiyle -->

- Kargo ücreti: {{KARGO_UCRETI}} · Toplam (KDV dahil): {{TOPLAM}}
- Ödeme şekli: Kredi/banka kartı, {{ODEME_KURULUSU}} güvenli ödeme altyapısı ile. Taksit seçilirse taksit tutarları ödeme ekranında gösterilir.

## 4. Teslimat

Mal, sipariş onayından itibaren en geç {{TESLIM_SURESI_GUN}} iş gününde kargoya verilir; bu süre her hâlükârda 30 günü aşmaz. Kişiye özel üretilen kalemlerde süre, teklif sayfasında belirtilen süredir. Teslimat {{KARGO_FIRMASI}} ile ya da Sivas içinde alıcıyla kararlaştırılırsa elden yapılır.

## 5. Cayma hakkı

Alıcı, malın kendisine veya gösterdiği üçüncü kişiye tesliminden itibaren 14 gün içinde hiçbir gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilir. Cayma bildirimi {{EPOSTA}} adresine, hesaptaki "İade talebi" düğmesiyle veya yazılı olarak yapılabilir. Satıcı, bildirimin kendisine ulaştığı tarihten itibaren 14 gün içinde ödemeyi, ödemede kullanılan yöntemle iade eder. Alıcı, cayma bildiriminden itibaren 10 gün içinde malı geri gönderir. {{IADE_KARGO_KURALI}} <!-- iade kargo ücretini kimin ödediği: avukata sor -->

**Cayma hakkının kullanılamayacağı durumlar:** Alıcının istekleri veya kişisel ihtiyaçları doğrultusunda hazırlanan mallar (ölçüye göre çizilip basılan parçalar, fotoğraftan üretilen figürler, alıcının gönderdiği model dosyasından basılan ürünler). Bu kalemler sepette "Kişiye özel üretim" olarak işaretlidir.

## 6. Ayıplı mal ve şikâyet

Ayıplı mallarda alıcının seçimlik hakları (sözleşmeden dönme, bedelden indirim, ücretsiz onarım, ayıpsız misli ile değiştirme) saklıdır; bu haklar kişiye özel üretim kalemlerinde de geçerlidir. Şikâyetler için {{EPOSTA}} ve {{TELEFON}}. Alıcı, Ticaret Bakanlığı'nın her yıl ilan ettiği parasal sınırlar dahilinde ikametgâhındaki veya işlemin yapıldığı yerdeki Tüketici Hakem Heyeti'ne veya Tüketici Mahkemesi'ne başvurabilir.

## 7. Diğer

Bu form ve mesafeli satış sözleşmesi sipariş sonrasında alıcının e-posta adresine gönderilir ve hesabında saklanır.

Sipariş tarihi: {{SIPARIS_TARIHI}} · Sipariş no: {{SIPARIS_NO}}

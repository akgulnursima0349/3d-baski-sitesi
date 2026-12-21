import Link from "next/link";
import { formatTL } from "@baski/core/money";

export function Price({ kurus }: { kurus: number }) {
  return <>{formatTL(kurus)}</>;
}

export function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav className="crumbs" aria-label="Sayfa yolu">
      {items.map(([label, href], i) => <span key={i}>{i > 0 && " / "}{href ? <Link href={href}>{label}</Link> : label}</span>)}
    </nav>
  );
}

export const FAQ_ITEMS: [string, string][] = [
  ["3D yazıcıyla basılmış ne demek?", "3D yazıcı, bilgisayarda çizdiğimiz parçayı ince plastik telden katman katman üreten bir makine. Bu sayede aynı oyunu her çocuğa göre daha büyük, dokulu ya da sade üretebiliyoruz."],
  ["Malzemeler güvenli mi?", "Kutular satışa açılmadan önce oyuncak güvenliği testlerinden (EN 71) geçirilip CE işaretiyle gönderilir. Tüm parçalar yutulamayacak boyutta tasarlanır."],
  ["Çocuğumun tanısını ya da raporunu yüklemem gerekiyor mu?", "Hayır. Tanı, RAM raporu ya da sağlık bilgisi istemiyoruz. Yalnızca materyal tercihlerini seçiyorsun."],
  ["İptal etmek kolay mı?", "Hesabım sayfasında tek tıkla iptal edebilirsin. Ödediğin dönemin kutusu yine gönderilir."],
  ["Çocuğum büyüyünce ne olur?", "12. kutudan sonra bir üst yaş grubunun 1. kutusuna geçeriz; geçişten önce sana e-posta göndeririz."],
  ["Kutuların konularını kim belirliyor?", "Konular okul öncesi eğitim programına ve 1. sınıf okuma-yazma sırasına göre hazırlanıyor; satıştan önce bir okul öncesi ve bir özel eğitim öğretmenine onaylatılıyor."],
];

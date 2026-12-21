export const FAQ_ITEMS: [string, string][] = [
  ["Hangi parçaları yapabiliyorsunuz?", "Ev aletlerinin plastik kulp, mandal, kapak ve tutucuları; araç içi döşeme klipsi, kapak ve tutucular; mobilya ve atölye parçaları. Fren, direksiyon, emniyet kemeri, hava yastığı çevresi ve motor bölmesi parçalarını güvenlik nedeniyle basmıyoruz."],
  ["Hangi malzemeyi kullanıyorsunuz?", "Ev içi ürünlerde PLA veya PETG, sıcak araç içinde güneşe dayanıklı PETG veya ASA, esnek parçalarda TPU, yük taşıyan parçalarda karbon takviyeli naylon (PA-CF)."],
  ["Ne kadar sürede gelir?", "Hazır ürünler 2 ila 5 iş gününde kargoda. Kişiye özel parçalarda süre teklifte yazar."],
  ["Kişiye özel ürünü iade edebilir miyim?", "Size özel ölçüyle üretilen ürünlerde cayma hakkı yoktur. Ama ürün hatalıysa ya da teklifte yazan ölçü payının dışındaysa ücretsiz yeniden basarız."],
  ["Fotoğraftan figür birebir aynı olur mu?", "Birebir olmaz. Baskıdan önce önizlemeyi onayına sunarız; beğenmezsen ödeme yapmazsın."],
  ["Silah parçası basıyor musunuz?", "Hayır. Silahın ana parçalarını, susturucuyu, şarjörü ve lazer nişangahı hiçbir koşulda basmıyoruz. Yalnızca dürbün aparatı, tutucu, kapak ve bakım sehpası gibi yasal aksesuarlar üretiyoruz."],
];

export function FAQ() {
  return <>{FAQ_ITEMS.map(([q, a]) => <details key={q}><summary>{q}</summary><p style={{ marginTop: 10 }}>{a}</p></details>)}</>;
}

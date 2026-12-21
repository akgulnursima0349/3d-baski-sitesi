/** Para her yerde kuruş cinsinden tam sayı olarak tutulur. */
export type Kurus = number;

const formatter = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
const wholeFormatter = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

export function assertKurus(value: number): Kurus {
  if (!Number.isSafeInteger(value)) throw new Error(`Geçersiz kuruş değeri: ${value}`);
  return value;
}

/** 12345 → "₺123,45"; tam liralarda ondalık gösterilmez. */
export function formatTL(kurus: Kurus): string {
  assertKurus(kurus);
  return kurus % 100 === 0 ? wholeFormatter.format(kurus / 100) : formatter.format(kurus / 100);
}

/** "123,45" ya da "123.45" → 12345. Geçersizse null. */
export function parseTL(input: string): Kurus | null {
  const cleaned = input.trim().replace(/\s|₺|TL/gi, "");
  if (!/^\d+([.,]\d{1,2})?$/.test(cleaned)) return null;
  const [lira, kurus = ""] = cleaned.replace(",", ".").split(".");
  return Number(lira) * 100 + Number(kurus.padEnd(2, "0"));
}

/** Ödeme kuruluşlarının beklediği "123.45" biçimi. */
export function toDecimalString(kurus: Kurus): string {
  assertKurus(kurus);
  const sign = kurus < 0 ? "-" : "";
  const abs = Math.abs(kurus);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

export function sum(values: readonly Kurus[]): Kurus {
  return values.reduce((a, b) => a + b, 0);
}

/** Kutu sırası ve kargo takvimi. Saf fonksiyonlar; birim testleri test/schedule.test.ts içinde. */
export interface AgeRange { slug: string; minMonths: number; maxMonths: number }

/** "2022-09" → bugüne göre ay cinsinden yaş */
export function ageInMonths(birthYearMonth: string, now: Date): number | null {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(birthYearMonth);
  if (!m) return null;
  const months = (now.getFullYear() - Number(m[1])) * 12 + (now.getMonth() + 1 - Number(m[2]));
  return months >= 0 ? months : null;
}

export function suggestAgeGroup(birthYearMonth: string, groups: readonly AgeRange[], now: Date): string | null {
  const months = ageInMonths(birthYearMonth, now);
  if (months === null) return null;
  return groups.find((g) => months >= g.minMonths && months <= g.maxMonths)?.slug ?? null;
}

/** 12. kutudan sonra bir üst yaş grubunun 1. kutusu; üst grup yoksa null (abonelik sona erer). */
export function nextBox(current: { ageGroupSlug: string; monthIndex: number }, groupsInOrder: readonly string[]): { ageGroupSlug: string; monthIndex: number } | null {
  if (current.monthIndex < 12) return { ageGroupSlug: current.ageGroupSlug, monthIndex: current.monthIndex + 1 };
  const i = groupsInOrder.indexOf(current.ageGroupSlug);
  const up = i >= 0 ? groupsInOrder[i + 1] : undefined;
  return up ? { ageGroupSlug: up, monthIndex: 1 } : null;
}

/**
 * Ödeme tarihinden sonra, üretim için en az `minProductionDays` gün bırakan ilk kargo günü.
 * Kargo günü her ayın `shipDay`. günüdür (1–28).
 */
export function firstShipDate(paidAt: Date, shipDay: number, minProductionDays: number): Date {
  if (!Number.isInteger(shipDay) || shipDay < 1 || shipDay > 28) throw new Error("Kargo günü 1 ile 28 arasında olmalı");
  const earliest = new Date(paidAt.getFullYear(), paidAt.getMonth(), paidAt.getDate() + minProductionDays);
  const candidate = new Date(earliest.getFullYear(), earliest.getMonth(), shipDay);
  return candidate >= earliest ? candidate : new Date(earliest.getFullYear(), earliest.getMonth() + 1, shipDay);
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, d.getDate());
}

/** Abonelik başlatılabilir mi: yaş grubunun ilk 3 kutusu öğretmen onaylı ve uygunluk belgeli olmalı. */
export function canSell(boxes: readonly { monthIndex: number; isReady: boolean; hasConformity: boolean }[]): boolean {
  return [1, 2, 3].every((i) => boxes.some((b) => b.monthIndex === i && b.isReady && b.hasConformity));
}

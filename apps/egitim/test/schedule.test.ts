import { describe, expect, it } from "vitest";
import { ageInMonths, suggestAgeGroup, nextBox, firstShipDate, canSell } from "../src/lib/schedule";

const groups = [
  { slug: "3-yas", minMonths: 36, maxMonths: 47 },
  { slug: "4-yas", minMonths: 48, maxMonths: 59 },
  { slug: "5-yas", minMonths: 60, maxMonths: 71 },
  { slug: "1-sinif", minMonths: 72, maxMonths: 95 },
];
const order = groups.map((g) => g.slug);
const now = new Date(2026, 11, 21);

describe("yaş grubu", () => {
  it("doğum yılı-ayından ay hesaplar", () => {
    expect(ageInMonths("2022-12", now)).toBe(48);
    expect(ageInMonths("2027-01", now)).toBeNull();
    expect(ageInMonths("2022-13", now)).toBeNull();
  });
  it("grup önerir", () => {
    expect(suggestAgeGroup("2023-06", groups, now)).toBe("3-yas");
    expect(suggestAgeGroup("2022-12", groups, now)).toBe("4-yas");
    expect(suggestAgeGroup("2025-01", groups, now)).toBeNull();
  });
});

describe("kutu sırası", () => {
  it("ay içinde ilerler", () => {
    expect(nextBox({ ageGroupSlug: "3-yas", monthIndex: 1 }, order)).toEqual({ ageGroupSlug: "3-yas", monthIndex: 2 });
  });
  it("12. kutudan sonra üst gruba geçer", () => {
    expect(nextBox({ ageGroupSlug: "3-yas", monthIndex: 12 }, order)).toEqual({ ageGroupSlug: "4-yas", monthIndex: 1 });
  });
  it("son grubun sonunda biter", () => {
    expect(nextBox({ ageGroupSlug: "1-sinif", monthIndex: 12 }, order)).toBeNull();
  });
});

describe("kargo takvimi", () => {
  it("üretim süresi yetiyorsa aynı ay", () => {
    expect(firstShipDate(new Date(2026, 11, 1), 15, 7)).toEqual(new Date(2026, 11, 15));
  });
  it("yetmiyorsa sonraki ay", () => {
    expect(firstShipDate(new Date(2026, 11, 21), 5, 7)).toEqual(new Date(2027, 0, 5));
    expect(firstShipDate(new Date(2026, 11, 10), 15, 7)).toEqual(new Date(2027, 0, 15));
  });
  it("geçersiz günü reddeder", () => {
    expect(() => firstShipDate(now, 31, 7)).toThrow();
  });
});

describe("satış kapısı", () => {
  it("ilk 3 kutu onaylı ve belgeli değilse kapalı", () => {
    const ok = [1, 2, 3].map((i) => ({ monthIndex: i, isReady: true, hasConformity: true }));
    expect(canSell(ok)).toBe(true);
    expect(canSell(ok.map((b) => (b.monthIndex === 2 ? { ...b, hasConformity: false } : b)))).toBe(false);
    expect(canSell(ok.slice(0, 2))).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { meshStats, estimatePrice } from "../src/estimate";

/** Kenar uzunluğu s olan küp, dışa bakan üçgenlerle. */
function cube(s: number): number[] {
  const v = ([x, y, z]: readonly [number, number, number]) => [x * s, y * s, z * s];
  const quads = [
    [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
    [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]],
    [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
  ] as const;
  const out: number[] = [];
  for (const [a, b, c, d] of quads) out.push(...v(a), ...v(b), ...v(c), ...v(a), ...v(c), ...v(d));
  return out;
}

/** UV küre */
function sphere(r: number, n = 128): number[] {
  const p = (i: number, j: number) => {
    const th = (Math.PI * i) / n, ph = (2 * Math.PI * j) / n;
    return [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)];
  };
  const out: number[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1);
    if (i !== 0) out.push(...a, ...b, ...d);
    if (i !== n - 1) out.push(...b, ...c, ...d);
  }
  return out;
}

describe("meshStats", () => {
  it("20 mm küpün hacmi 8 cm³", () => {
    const s = meshStats(cube(20));
    expect(s.volume / 1000).toBeCloseTo(8, 6);
    expect(s.area).toBeCloseTo(2400, 6);
    expect(s.bbox).toEqual([20, 20, 20]);
    expect(s.watertight).toBe(true);
  });
  it("r=10 mm küre ≈ 4,19 cm³ (±%1)", () => {
    const s = meshStats(sphere(10));
    expect(Math.abs(s.volume / 1000 - 4.18879) / 4.18879).toBeLessThan(0.01);
  });
  it("açık ağı yakalar", () => {
    const s = meshStats(cube(10).slice(0, -18));
    expect(s.watertight).toBe(false);
  });
  it("hatalı uzunluğu reddeder", () => {
    expect(() => meshStats([1, 2, 3])).toThrow();
  });
});

describe("estimatePrice", () => {
  const stats = meshStats(cube(20));
  it("inç birimi hacmi doğru ölçekler", () => {
    const mm = estimatePrice({ stats, unitToMm: 1, material: "PLA", infill: 0.25, quantity: 1 });
    const inch = estimatePrice({ stats: meshStats(cube(20 / 25.4)), unitToMm: 25.4, material: "PLA", infill: 0.25, quantity: 1 });
    expect(inch.volumeCm3).toBeCloseTo(mm.volumeCm3, 6);
  });
  it("asgari tutarın altına inmez, aralık sıralı", () => {
    const e = estimatePrice({ stats, unitToMm: 1, material: "PLA", infill: 0.15, quantity: 1 });
    expect(e.priceMinKurus).toBeGreaterThanOrEqual(15000);
    expect(e.priceMaxKurus).toBeGreaterThan(e.priceMinKurus);
  });
  it("adetle çarpar", () => {
    const one = estimatePrice({ stats: meshStats(cube(80)), unitToMm: 1, material: "PETG", infill: 0.25, quantity: 1 });
    const three = estimatePrice({ stats: meshStats(cube(80)), unitToMm: 1, material: "PETG", infill: 0.25, quantity: 3 });
    expect(three.priceMinKurus).toBe(one.priceMinKurus * 3);
  });
  it("baskı hacmini aşan parçayı işaretler", () => {
    const e = estimatePrice({ stats: meshStats(cube(300)), unitToMm: 1, material: "PLA", infill: 0.25, quantity: 1 });
    expect(e.exceedsBuildVolume).toBe(true);
  });
  it("geçersiz girdiyi reddeder", () => {
    expect(() => estimatePrice({ stats, unitToMm: 1, material: "PLA", infill: 2, quantity: 1 })).toThrow();
    expect(() => estimatePrice({ stats, unitToMm: 1, material: "PLA", infill: 0.2, quantity: 0 })).toThrow();
  });
});

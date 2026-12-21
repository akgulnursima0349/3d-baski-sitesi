/**
 * Model yükle, fiyat al: üçgen ağından hacim, yüzey alanı ve tahmini fiyat.
 * Tarayıcıda (Web Worker) ve sunucuda aynı fonksiyon çalışır.
 */
export type Material = "PLA" | "PETG" | "ASA" | "TPU";

export interface PriceParams {
  /** Fire dahil filament maliyeti, TL/g */
  filamentTlPerGram: number;
  /** Makine saat maliyeti (elektrik + amortisman + bakım), TL */
  machineTlPerHour: number;
  /** Paketleme, TL */
  packagingTl: number;
  densities: Record<Material, number>;
  /** Malzemeye göre basılan gram/saat aralığı [yavaş, hızlı] */
  speeds: Record<Material, [number, number]>;
  wallThicknessCm: number;
  wasteFactor: number;
  lowMultiplier: number;
  highMultiplier: number;
  minimumTl: number;
  buildVolumeMm: [number, number, number];
}

/** Varsayılanlar iş planındaki tahminlerdir; gerçek faturalarla güncellenir. */
export const DEFAULT_PARAMS: PriceParams = {
  filamentTlPerGram: 1.35,
  machineTlPerHour: 21,
  packagingTl: 20,
  densities: { PLA: 1.24, PETG: 1.27, ASA: 1.07, TPU: 1.21 },
  speeds: { PLA: [12, 20], PETG: [10, 16], ASA: [9, 14], TPU: [5, 8] },
  wallThicknessCm: 0.12,
  wasteFactor: 1.15,
  lowMultiplier: 2.5,
  highMultiplier: 3.2,
  minimumTl: 150,
  buildVolumeMm: [256, 256, 256],
};

export interface MeshStats {
  /** mm³ */
  volume: number;
  /** mm² */
  area: number;
  /** mm */
  bbox: [number, number, number];
  triangles: number;
  /** null: kontrol edilmedi (çok büyük ağ) */
  watertight: boolean | null;
}

/** positions: düz üçgen listesi (her üçgen 9 sayı), birim dosyanın birimi. */
export function meshStats(positions: ArrayLike<number>, opts: { maxTrianglesForWatertight?: number } = {}): MeshStats {
  const p = positions;
  if (p.length % 9 !== 0) throw new Error("Konum dizisi 9'un katı olmalı");
  const triangles = p.length / 9;
  let volume = 0;
  let area = 0;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i]!, ay = p[i + 1]!, az = p[i + 2]!;
    const bx = p[i + 3]!, by = p[i + 4]!, bz = p[i + 5]!;
    const cx = p[i + 6]!, cy = p[i + 7]!, cz = p[i + 8]!;
    volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    for (let j = 0; j < 9; j++) {
      const v = p[i + j]!;
      const k = j % 3;
      if (v < min[k]!) min[k] = v;
      if (v > max[k]!) max[k] = v;
    }
  }
  const limit = opts.maxTrianglesForWatertight ?? 400_000;
  let watertight: boolean | null = null;
  if (triangles <= limit) {
    const key = (i: number) => `${p[i]!.toFixed(4)},${p[i + 1]!.toFixed(4)},${p[i + 2]!.toFixed(4)}`;
    const edges = new Map<string, number>();
    for (let i = 0; i < p.length; i += 9) {
      const v = [key(i), key(i + 3), key(i + 6)];
      for (let e = 0; e < 3; e++) {
        const a = v[e]!, b = v[(e + 1) % 3]!;
        const k = a < b ? `${a}|${b}` : `${b}|${a}`;
        edges.set(k, (edges.get(k) ?? 0) + 1);
      }
    }
    watertight = triangles > 0 && [...edges.values()].every((c) => c === 2);
  }
  const bbox = triangles ? (max.map((v, k) => v - min[k]!) as [number, number, number]) : ([0, 0, 0] as [number, number, number]);
  return { volume: Math.abs(volume), area, bbox, triangles, watertight };
}

export interface EstimateInput {
  stats: MeshStats;
  /** dosya biriminin mm karşılığı: mm=1, cm=10, inç=25.4 */
  unitToMm: number;
  material: Material;
  /** 0..1 */
  infill: number;
  quantity: number;
}

export interface Estimate {
  volumeCm3: number;
  bboxMm: [number, number, number];
  grams: number;
  hoursMin: number;
  hoursMax: number;
  /** kuruş, KDV dahil, adet dahil */
  priceMinKurus: number;
  priceMaxKurus: number;
  exceedsBuildVolume: boolean;
  needsRepair: boolean;
}

const roundTo10 = (tl: number) => Math.round(tl / 10) * 10;

export function estimatePrice(input: EstimateInput, params: PriceParams = DEFAULT_PARAMS): Estimate {
  const { stats, unitToMm, material, infill, quantity } = input;
  if (!(infill >= 0 && infill <= 1)) throw new Error("Doluluk 0 ile 1 arasında olmalı");
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Adet en az 1 olmalı");
  const volumeCm3 = (stats.volume * unitToMm ** 3) / 1000;
  const areaCm2 = (stats.area * unitToMm ** 2) / 100;
  const bboxMm = stats.bbox.map((x) => x * unitToMm) as [number, number, number];
  const shell = Math.min(volumeCm3, areaCm2 * params.wallThicknessCm);
  const inner = Math.max(volumeCm3 - shell, 0);
  const grams = (shell + inner * infill) * params.densities[material] * params.wasteFactor;
  const [slow, fast] = params.speeds[material];
  const hoursMin = grams / fast;
  const hoursMax = grams / slow;
  const cost = (hours: number) => grams * params.filamentTlPerGram + hours * params.machineTlPerHour + params.packagingTl;
  const needsRepair = stats.watertight === false;
  const widen = needsRepair ? 1.25 : 1;
  const unitMin = Math.max(params.minimumTl, roundTo10(cost(hoursMin) * params.lowMultiplier));
  const unitMax = Math.max(unitMin + 10, roundTo10(cost(hoursMax) * params.highMultiplier * widen));
  return {
    volumeCm3,
    bboxMm,
    grams,
    hoursMin,
    hoursMax,
    priceMinKurus: unitMin * quantity * 100,
    priceMaxKurus: unitMax * quantity * 100,
    exceedsBuildVolume: bboxMm.some((x, i) => x > params.buildVolumeMm[i]!),
    needsRepair,
  };
}

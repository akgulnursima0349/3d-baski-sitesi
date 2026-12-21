"use server";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db, nextNumber } from "@/lib/db";
import { storeImage, storeModel, deleteStored, UploadError } from "@/lib/storage";
import { meshStats, estimatePrice, type Material } from "@baski/core/estimate";
import { parseStl } from "@baski/core/stl";

export type QuoteState = { error?: string };

const contact = {
  fullName: z.string().trim().min(3, "Ad soyad gerekli").max(120),
  email: z.string().trim().email("Geçerli bir e-posta yaz").max(200),
  phone: z.string().trim().max(20).optional(),
  contactPreference: z.enum(["EMAIL", "WHATSAPP", "PHONE"]).default("EMAIL"),
};

const part = z.object({
  ...contact,
  description: z.string().trim().min(5, "Parçanın ne işe yaradığını yaz").max(2000),
  usageLocation: z.enum(["Ev", "Araç içi", "Atölye / iş yeri", "Diğer"]),
  quantity: z.coerce.number().int().min(1).max(100),
  dimensions: z.string().trim().max(300),
  cannotMeasure: z.enum(["on"]).optional(),
  heatExposure: z.string().trim().max(60),
  material: z.string().trim().max(30),
  safetyOk: z.enum(["on"]).optional(),
});

const figure = z.object({
  ...contact,
  size: z.enum(["Küçük (yaklaşık 6 cm)", "Orta (yaklaşık 10 cm)", "Büyük (yaklaşık 15 cm)"]),
  subject: z.enum(["Evcil hayvan", "Nesne", "Bina / yapı", "Kişi"]),
  note: z.string().trim().max(1000).optional(),
  consent: z.enum(["on"]).optional(),
});

const model = z.object({
  ...contact,
  material: z.enum(["PLA", "PETG", "ASA", "TPU"]),
  infill: z.coerce.number().min(0.1).max(1),
  unitToMm: z.coerce.number().refine((v) => [1, 10, 25.4].includes(v)),
  quantity: z.coerce.number().int().min(1).max(50),
  note: z.string().trim().max(1000).optional(),
  clientStats: z.string().max(2000).optional(),
});

const strings = (form: FormData) => Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
const files = (form: FormData, name: string) => form.getAll(name).filter((f): f is File => f instanceof File && f.size > 0);
const first = (e: z.ZodError) => e.issues[0]?.message ?? "Formu kontrol et";
const DAYS_180 = 180 * 24 * 3600 * 1000;

async function create(kind: "PART_FROM_PHOTO" | "FIGURE_FROM_PHOTO" | "MODEL_UPLOAD", data: Record<string, unknown>, stored: { key: string; mime: string; sizeBytes: number; originalName: string; kind: string }[]) {
  const number = await nextNumber("quote");
  const q = await db.quoteRequest.create({
    data: {
      ...(data as object), number, kind, accessToken: randomBytes(24).toString("base64url"),
      files: { create: stored.map((s) => ({ kind: s.kind, storageKey: s.key, originalName: s.originalName, mime: s.mime, sizeBytes: s.sizeBytes, deleteAfter: new Date(Date.now() + DAYS_180) })) },
    } as Parameters<typeof db.quoteRequest.create>[0]["data"],
  });
  return q;
}

async function withFiles<T>(fn: (saved: { key: string; mime: string; sizeBytes: number; originalName: string; kind: string }[]) => Promise<T>) {
  const saved: { key: string; mime: string; sizeBytes: number; originalName: string; kind: string }[] = [];
  try {
    return await fn(saved);
  } catch (e) {
    await Promise.all(saved.map((s) => deleteStored(s.key)));
    throw e;
  }
}

export async function submitPart(_: QuoteState, form: FormData): Promise<QuoteState> {
  const p = part.safeParse(strings(form));
  if (!p.success) return { error: first(p.error) };
  const d = p.data;
  if (d.usageLocation === "Araç içi" && !d.safetyOk) return { error: "Araç içi parçalarda güvenlik onayını işaretlemen gerekiyor." };
  if (!d.cannotMeasure && !d.dimensions) return { error: "En az bir ölçü yaz ya da ölçemediğini işaretle." };
  if (d.contactPreference !== "EMAIL" && !d.phone) return { error: "WhatsApp ya da telefon için numaranı yaz." };
  const photos = files(form, "photos");
  if (photos.length < 3 || photos.length > 8) return { error: "3 ile 8 arasında fotoğraf ekle." };
  let q;
  try {
    q = await withFiles(async (saved) => {
      for (const f of photos) saved.push({ ...(await storeImage(f)), kind: "PHOTO" });
      return create("PART_FROM_PHOTO", {
        fullName: d.fullName, email: d.email.toLowerCase(), phone: d.phone || null, contactPreference: d.contactPreference,
        description: d.description, usageLocation: d.usageLocation, quantity: d.quantity, material: d.material, heatExposure: d.heatExposure,
        dimensions: d.cannotMeasure ? "Müşteri ölçemiyor; parçayı gönderebilir" : d.dimensions, proofPrintNeeded: true,
      }, saved);
    });
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
  redirect(`/teklif/${q.number}?t=${q.accessToken}`);
}

export async function submitFigure(_: QuoteState, form: FormData): Promise<QuoteState> {
  const p = figure.safeParse(strings(form));
  if (!p.success) return { error: first(p.error) };
  const d = p.data;
  if (d.subject === "Kişi" && !d.consent) return { error: "Kişi figürü için izin beyanını işaretlemen gerekiyor." };
  const photos = files(form, "photos");
  if (photos.length < 1 || photos.length > 5) return { error: "1 ile 5 arasında fotoğraf ekle." };
  let q;
  try {
    q = await withFiles(async (saved) => {
      for (const f of photos) saved.push({ ...(await storeImage(f)), kind: "PHOTO" });
      return create("FIGURE_FROM_PHOTO", {
        fullName: d.fullName, email: d.email.toLowerCase(), phone: d.phone || null, contactPreference: d.contactPreference,
        description: `${d.subject}. ${d.note ?? ""}`.trim(), figureSize: d.size, material: "PLA", quantity: 1,
      }, saved);
    });
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
  redirect(`/teklif/${q.number}?t=${q.accessToken}`);
}

export async function submitModel(_: QuoteState, form: FormData): Promise<QuoteState> {
  const p = model.safeParse(strings(form));
  if (!p.success) return { error: first(p.error) };
  const d = p.data;
  const file = files(form, "model")[0];
  if (!file) return { error: "Model dosyasını ekle." };
  let q;
  try {
    q = await withFiles(async (saved) => {
      const s = await storeModel(file);
      saved.push({ ...s, kind: "MODEL" });
      // Sunucu, tarayıcının hesabına güvenmez: STL'yi yeniden okuyup hesaplar.
      let stats = null, est = null;
      if (s.originalName.toLowerCase().endsWith(".stl")) {
        stats = meshStats(parseStl(new Uint8Array(await file.arrayBuffer())));
        est = estimatePrice({ stats, unitToMm: d.unitToMm, material: d.material as Material, infill: d.infill, quantity: d.quantity });
      }
      let client: unknown = null;
      try { client = d.clientStats ? JSON.parse(d.clientStats) : null; } catch { client = null; }
      return create("MODEL_UPLOAD", {
        fullName: d.fullName, email: d.email.toLowerCase(), phone: d.phone || null, contactPreference: d.contactPreference,
        description: d.note || `${s.originalName} için baskı fiyatı`, material: d.material, quantity: d.quantity,
        dimensions: est ? est.bboxMm.map((x) => x.toFixed(1)).join(" × ") + " mm" : null,
        modelStats: { server: est ? { ...est, triangles: stats!.triangles, watertight: stats!.watertight } : null, client, infill: d.infill, unitToMm: d.unitToMm },
        estimateMinKurus: est?.priceMinKurus ?? null, estimateMaxKurus: est?.priceMaxKurus ?? null,
      }, saved);
    });
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    if (e instanceof Error && /STL/.test(e.message)) return { error: e.message };
    throw e;
  }
  redirect(`/teklif/${q.number}?t=${q.accessToken}`);
}

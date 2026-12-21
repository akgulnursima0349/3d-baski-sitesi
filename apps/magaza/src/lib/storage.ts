import "server-only";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import { env } from "./env";

export const IMAGE_MAX = 15 * 1024 * 1024;
export const MODEL_MAX = 50 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

export class UploadError extends Error {}

const root = () => path.resolve(env.UPLOAD_DIR);

/**
 * Fotoğrafı doğrular (uzantıya değil içeriğe bakar), konum dahil tüm EXIF verisini siler,
 * HEIC'i JPEG'e çevirir ve depoya yazar. Dönen anahtar herkese açık değildir.
 */
export async function storeImage(file: File) {
  if (file.size > IMAGE_MAX) throw new UploadError(`${file.name}: dosya 15 MB'tan büyük`);
  const buf = Buffer.from(await file.arrayBuffer());
  const type = await fileTypeFromBuffer(buf);
  if (!type || !IMAGE_TYPES.has(type.mime)) throw new UploadError(`${file.name}: desteklenmeyen dosya türü`);
  const out = await sharp(buf, { failOn: "error" }).rotate().jpeg({ quality: 88 }).toBuffer(); // metadata kopyalanmaz
  return save(out, "jpg", "image/jpeg", file.name);
}

/** STL (ikili ya da ASCII) ve 3MF (zip) dosyalarını doğrular. */
export async function storeModel(file: File) {
  if (file.size > MODEL_MAX) throw new UploadError(`${file.name}: dosya 50 MB'tan büyük`);
  const buf = Buffer.from(await file.arrayBuffer());
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".3mf")) {
    if (buf.subarray(0, 4).toString("binary") !== "PK\u0003\u0004") throw new UploadError(`${file.name}: geçerli bir 3MF değil`);
    return save(buf, "3mf", "model/3mf", file.name);
  }
  if (!lower.endsWith(".stl")) throw new UploadError(`${file.name}: yalnızca STL ve 3MF kabul edilir`);
  const ascii = buf.subarray(0, 5).toString("ascii").toLowerCase() === "solid" && buf.includes("facet");
  const binaryOk = buf.length >= 84 && buf.length === 84 + buf.readUInt32LE(80) * 50;
  if (!ascii && !binaryOk) throw new UploadError(`${file.name}: geçerli bir STL değil`);
  return save(buf, "stl", "model/stl", file.name);
}

async function save(buf: Buffer, ext: string, mime: string, originalName: string) {
  const now = new Date();
  const key = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;
  const full = path.join(root(), key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buf);
  return { key, mime, sizeBytes: buf.length, originalName: originalName.slice(0, 200) };
}

export async function readStored(key: string) {
  const full = path.resolve(root(), key);
  if (!full.startsWith(root() + path.sep)) throw new UploadError("Geçersiz anahtar");
  return readFile(full);
}

export async function deleteStored(key: string) {
  const full = path.resolve(root(), key);
  if (!full.startsWith(root() + path.sep)) return;
  await unlink(full).catch(() => {});
}

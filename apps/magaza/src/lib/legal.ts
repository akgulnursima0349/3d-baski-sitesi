import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";

export const LEGAL_VERSION = "2026-12-21";

export const LEGAL_PAGES = {
  "on-bilgilendirme-formu": "Ön bilgilendirme formu",
  "mesafeli-satis-sozlesmesi": "Mesafeli satış sözleşmesi",
  "iade-ve-cayma": "İade ve cayma koşulları",
  "kvkk-aydinlatma-metni": "KVKK aydınlatma metni",
  "cerez-politikasi": "Çerez politikası",
} as const;
export type LegalSlug = keyof typeof LEGAL_PAGES;

/** Taslak Markdown'ı HTML'e çevirir. İçerik depodaki sabit dosyalardan gelir, kullanıcı girdisi değildir. */
export async function legalHtml(slug: LegalSlug, vars: Record<string, string> = {}) {
  const file = path.join(process.cwd(), "content", "yasal", `${slug}.md`);
  let md = await readFile(file, "utf8");
  md = md.replace(/^---[\s\S]*?---\n/, "").replace(/^>.*\n/gm, "");
  md = md.replace(/\{\{([A-Z_|]+)\}\}/g, (_, k: string) => vars[k] ?? "…");
  return marked.parse(md, { async: false }) as string;
}

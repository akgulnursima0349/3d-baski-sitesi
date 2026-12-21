import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { readStored } from "@/lib/storage";

/** Müşteri dosyaları herkese açık değildir; yalnızca yönetim oturumuyla okunur. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return new NextResponse("Yetkisiz", { status: 401 });
  const { id } = await params;
  const f = await db.quoteFile.findUnique({ where: { id } });
  if (!f) return new NextResponse("Bulunamadı", { status: 404 });
  const body = await readStored(f.storageKey);
  const inline = f.mime.startsWith("image/");
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.originalName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import "server-only";
import { PrismaClient } from "@/generated/prisma";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;

/** "3D-2612-0001" gibi insan okunur numara; eşzamanlı isteklerde çakışmaz. */
export async function nextNumber(name: "order" | "quote"): Promise<string> {
  const now = new Date();
  const period = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const key = `${name}-${period}`;
  const rows = await db.$queryRaw<{ value: number }[]>`
    INSERT INTO "Sequence" ("name", "value") VALUES (${key}, 1)
    ON CONFLICT ("name") DO UPDATE SET "value" = "Sequence"."value" + 1
    RETURNING "value"`;
  const n = rows[0]?.value ?? 1;
  return `${name === "order" ? "3D" : "T"}-${period}-${String(n).padStart(4, "0")}`;
}

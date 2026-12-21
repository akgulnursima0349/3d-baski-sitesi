import "server-only";
import { db } from "./db";
import { env } from "./env";
import { canSell } from "./schedule";

export async function ageGroupsWithBoxes() {
  return db.ageGroup.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, include: { boxes: { orderBy: { monthIndex: "asc" } } } });
}

/** Yaş grubu satışa açık mı: ilk 3 kutu öğretmen onaylı ve uygunluk belgeli olmalı. */
export function sellable(boxes: { monthIndex: number; isReady: boolean; conformityDocDate: Date | null }[]) {
  return canSell(boxes.map((b) => ({ monthIndex: b.monthIndex, isReady: b.isReady, hasConformity: !!b.conformityDocDate || env.ALLOW_DEMO_CONFORMITY })));
}

export async function plans() {
  return db.subscriptionPlan.findMany({ where: { isActive: true, ...(env.EDUCATION_YEARLY_PLAN ? {} : { interval: "MONTHLY" }) }, orderBy: { priceKurus: "asc" } });
}

export const needTags = () => db.needTag.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });

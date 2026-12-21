import { PrismaClient } from "../src/generated/prisma";
import { CURRICULUM, NEED_TAGS, PLANS } from "../content/egitim/mufredat";

const db = new PrismaClient();

async function main() {
  for (const [i, a] of CURRICULUM.entries()) {
    const data = { slug: a.slug, name: a.name, minMonths: a.minMonths, maxMonths: a.maxMonths, sortOrder: i + 1, color: a.color };
    const g = await db.ageGroup.upsert({ where: { slug: a.slug }, create: data, update: data });
    for (const [j, m] of a.months.entries()) {
      const box = { theme: m.theme, contents: m.contents, skills: m.skills, isReady: m.isReady };
      await db.curriculumBox.upsert({ where: { ageGroupId_monthIndex: { ageGroupId: g.id, monthIndex: j + 1 } }, create: { ...box, ageGroupId: g.id, monthIndex: j + 1 }, update: box });
    }
  }
  for (const [i, n] of NEED_TAGS.entries()) {
    await db.needTag.upsert({ where: { slug: n.slug }, create: { ...n, sortOrder: i + 1 }, update: { ...n, sortOrder: i + 1 } });
  }
  for (const p of PLANS) {
    await db.subscriptionPlan.upsert({ where: { slug: p.slug }, create: { ...p, isActive: p.interval === "MONTHLY" }, update: { name: p.name, priceKurus: p.priceKurus } });
  }
  if (process.env.ALLOW_DEMO_CONFORMITY === "true") {
    await db.inviteCode.upsert({ where: { code: "PILOT-DENEME" }, create: { code: "PILOT-DENEME", note: "Yerel geliştirme" }, update: {} });
  }
  console.log(`${CURRICULUM.length} yaş grubu, ${CURRICULUM.length * 12} kutu, ${NEED_TAGS.length} ihtiyaç etiketi, ${PLANS.length} plan hazır.`);
}

main().finally(() => db.$disconnect());

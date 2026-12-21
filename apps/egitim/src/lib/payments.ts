import "server-only";
import { FakePaymentProvider, type FakeStore } from "@baski/payments";
import { db } from "./db";

const dbStore: FakeStore = {
  async save(s) {
    await db.paymentSession.upsert({
      where: { token: s.token },
      create: { token: s.token, reference: s.reference, amountKurus: s.amountKurus, status: s.status },
      update: { status: s.status },
    });
  },
  async get(token) {
    const r = await db.paymentSession.findUnique({ where: { token } });
    return r ? { token: r.token, reference: r.reference, amountKurus: r.amountKurus, status: r.status as "SUCCESS" | "FAILURE" | "PENDING" } : null;
  },
};

export const payments = new FakePaymentProvider(dbStore, (token) => `/odeme/deneme/${encodeURIComponent(token)}`);

import { describe, expect, it } from "vitest";
import { orderMachine, quoteMachine, subscriptionMachine, TransitionError } from "../src/state";

describe("durum makineleri", () => {
  it("sipariş: izinli geçişler", () => {
    expect(orderMachine.assert("PENDING_PAYMENT", "PAID")).toBe("PAID");
    expect(orderMachine.can("PAID", "IN_PRODUCTION")).toBe(true);
    expect(orderMachine.can("SHIPPED", "DELIVERED")).toBe(true);
  });
  it("sipariş: izinsiz geçişler", () => {
    expect(() => orderMachine.assert("PENDING_PAYMENT", "SHIPPED")).toThrow(TransitionError);
    expect(orderMachine.can("CANCELLED", "PAID")).toBe(false);
    expect(orderMachine.can("DELIVERED", "PAID")).toBe(false);
  });
  it("teklif", () => {
    expect(quoteMachine.can("NEW", "OFFERED")).toBe(true);
    expect(quoteMachine.can("OFFERED", "PAID")).toBe(false);
    expect(quoteMachine.can("ACCEPTED", "PAID")).toBe(true);
    expect(quoteMachine.next("PAID")).toEqual([]);
  });
  it("abonelik", () => {
    expect(subscriptionMachine.can("ACTIVE", "PAUSED")).toBe(true);
    expect(subscriptionMachine.can("CANCELLED", "ACTIVE")).toBe(false);
  });
});

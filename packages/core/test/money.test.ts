import { describe, expect, it } from "vitest";
import { formatTL, parseTL, toDecimalString, assertKurus } from "../src/money";

describe("money", () => {
  it("biçimlendirir", () => {
    expect(formatTL(15000).replace(/\s/g, " ")).toBe("₺150");
    expect(formatTL(12345)).toContain("123,45");
  });
  it("ayrıştırır", () => {
    expect(parseTL("123,45")).toBe(12345);
    expect(parseTL("123.4")).toBe(12340);
    expect(parseTL("150 TL")).toBe(15000);
    expect(parseTL("abc")).toBeNull();
    expect(parseTL("1.234,56")).toBeNull();
  });
  it("ödeme biçimi", () => {
    expect(toDecimalString(15000)).toBe("150.00");
    expect(toDecimalString(5)).toBe("0.05");
  });
  it("ondalık kuruşu reddeder", () => {
    expect(() => assertKurus(1.5)).toThrow();
  });
});

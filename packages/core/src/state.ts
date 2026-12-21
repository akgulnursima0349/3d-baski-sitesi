/** İzinli durum geçişleri. İzinsiz geçiş hata fırlatır. */
export class TransitionError extends Error {}

function machine<S extends string>(name: string, table: Record<S, readonly S[]>) {
  return {
    can(from: S, to: S): boolean {
      return table[from].includes(to);
    },
    assert(from: S, to: S): S {
      if (!table[from].includes(to)) throw new TransitionError(`${name}: ${from} → ${to} geçişine izin yok`);
      return to;
    },
    next(from: S): readonly S[] {
      return table[from];
    },
  };
}

export type OrderStatus =
  | "PENDING_PAYMENT" | "PAID" | "IN_PRODUCTION" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUND_REQUESTED" | "REFUNDED";

export const orderMachine = machine<OrderStatus>("Sipariş", {
  PENDING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["IN_PRODUCTION", "CANCELLED"],
  IN_PRODUCTION: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["REFUND_REQUESTED"],
  REFUND_REQUESTED: ["REFUNDED", "DELIVERED"],
  CANCELLED: [],
  REFUNDED: [],
});

export type QuoteStatus = "NEW" | "IN_REVIEW" | "NEEDS_INFO" | "OFFERED" | "ACCEPTED" | "PAID" | "REJECTED" | "EXPIRED";

export const quoteMachine = machine<QuoteStatus>("Teklif", {
  NEW: ["IN_REVIEW", "OFFERED", "REJECTED"],
  IN_REVIEW: ["NEEDS_INFO", "OFFERED", "REJECTED"],
  NEEDS_INFO: ["IN_REVIEW", "REJECTED"],
  OFFERED: ["ACCEPTED", "REJECTED", "EXPIRED"],
  ACCEPTED: ["PAID", "EXPIRED"],
  PAID: [],
  REJECTED: [],
  EXPIRED: [],
});

export type SubscriptionStatus = "PENDING" | "ACTIVE" | "PAST_DUE" | "PAUSED" | "CANCELLED" | "EXPIRED";

export const subscriptionMachine = machine<SubscriptionStatus>("Abonelik", {
  PENDING: ["ACTIVE", "CANCELLED"],
  ACTIVE: ["PAUSED", "PAST_DUE", "CANCELLED", "EXPIRED"],
  PAUSED: ["ACTIVE", "CANCELLED"],
  PAST_DUE: ["ACTIVE", "CANCELLED"],
  CANCELLED: [],
  EXPIRED: [],
});

export const ORDER_STATUS_TR: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Ödeme bekleniyor",
  PAID: "Ödendi",
  IN_PRODUCTION: "Üretimde",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim edildi",
  CANCELLED: "İptal edildi",
  REFUND_REQUESTED: "İade talep edildi",
  REFUNDED: "İade edildi",
};

export const QUOTE_STATUS_TR: Record<QuoteStatus, string> = {
  NEW: "Yeni",
  IN_REVIEW: "İnceleniyor",
  NEEDS_INFO: "Bilgi bekleniyor",
  OFFERED: "Teklif verildi",
  ACCEPTED: "Kabul edildi",
  PAID: "Ödendi",
  REJECTED: "Reddedildi",
  EXPIRED: "Süresi doldu",
};

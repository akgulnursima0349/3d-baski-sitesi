/**
 * Ödeme sağlayıcı arayüzü. İlk aşamada yalnızca FakePaymentProvider (deneme ödemesi) vardır;
 * iyzico adaptörü son adımda bu arayüzün arkasına eklenir. Kart bilgisi hiçbir zaman sitenin
 * sunucusuna gelmez: sağlayıcı kendi barındırdığı sayfayı açar, site sonucu sunucudan sorgular.
 */
export interface CheckoutRequest {
  /** Siparişin benzersiz numarası */
  reference: string;
  amountKurus: number;
  buyer: { name: string; email: string; phone: string };
  items: { name: string; quantity: number; unitPriceKurus: number }[];
  /** Ödeme sonrası dönülecek tam adres; sağlayıcı sonuna ?token=... ekler */
  callbackUrl: string;
}

export interface CheckoutSession {
  token: string;
  redirectUrl: string;
}

export interface CheckoutResult {
  token: string;
  reference: string;
  status: "SUCCESS" | "FAILURE" | "PENDING";
  paidKurus: number;
  paymentId: string | null;
}

export interface PaymentProvider {
  readonly name: string;
  readonly isTest: boolean;
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /** Sonuç her zaman sunucudan sunucuya sorgulanır; tarayıcıdan gelen değere güvenilmez. */
  retrieveCheckout(token: string): Promise<CheckoutResult>;
}

/**
 * Deneme ödemesi: gerçek para çekilmez. Oturumlar bir depoda tutulur (uygulama veritabanı ya da bellek).
 * Uygulama, `redirectUrl` ile kendi "deneme ödeme" sayfasını gösterir ve kullanıcı onaylayınca `complete` çağrılır.
 */
export interface FakeStore {
  save(s: { token: string; reference: string; amountKurus: number; status: CheckoutResult["status"] }): Promise<void>;
  get(token: string): Promise<{ token: string; reference: string; amountKurus: number; status: CheckoutResult["status"] } | null>;
}

export function memoryStore(): FakeStore {
  const m = new Map<string, { token: string; reference: string; amountKurus: number; status: CheckoutResult["status"] }>();
  return {
    async save(s) { m.set(s.token, { ...s }); },
    async get(t) { return m.get(t) ?? null; },
  };
}

export class FakePaymentProvider implements PaymentProvider {
  readonly name = "deneme";
  readonly isTest = true;
  constructor(private readonly store: FakeStore, private readonly pagePath: (token: string) => string) {}

  async createCheckout(req: CheckoutRequest): Promise<CheckoutSession> {
    if (!Number.isSafeInteger(req.amountKurus) || req.amountKurus <= 0) throw new Error("Geçersiz tutar");
    const token = `fake_${crypto.randomUUID()}`;
    await this.store.save({ token, reference: req.reference, amountKurus: req.amountKurus, status: "PENDING" });
    return { token, redirectUrl: this.pagePath(token) };
  }

  async complete(token: string, outcome: "SUCCESS" | "FAILURE"): Promise<void> {
    const s = await this.store.get(token);
    if (!s) throw new Error("Ödeme oturumu bulunamadı");
    if (s.status !== "PENDING") return;
    await this.store.save({ ...s, status: outcome });
  }

  async retrieveCheckout(token: string): Promise<CheckoutResult> {
    const s = await this.store.get(token);
    if (!s) return { token, reference: "", status: "FAILURE", paidKurus: 0, paymentId: null };
    return {
      token,
      reference: s.reference,
      status: s.status,
      paidKurus: s.status === "SUCCESS" ? s.amountKurus : 0,
      paymentId: s.status === "SUCCESS" ? `fakepay_${token.slice(5, 17)}` : null,
    };
  }
}

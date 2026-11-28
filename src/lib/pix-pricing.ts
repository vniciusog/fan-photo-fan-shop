export const PIX_PRODUCT_HASH = "prod_86c0af23a7643eea";
export const MODEL_PRICE_CENTS = [6878, 4698] as const;
export const EXPRESS_SHIPPING_CENTS = 2190;

export function pixAmountCents(model: number, quantity: number, shipping: number) {
  const price = MODEL_PRICE_CENTS[model];
  if (price === undefined || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 || (shipping !== 0 && shipping !== 1)) throw new Error("Pedido inválido");
  return price * quantity + (shipping ? EXPRESS_SHIPPING_CENTS : 0);
}

export function mapProviderStatus(status: unknown) {
  const s = String(status ?? "").toLowerCase();
  if (["approved", "paid", "completed"].includes(s)) return "approved";
  if (["refunded", "refund"].includes(s)) return "refunded";
  if (["disputed", "chargeback"].includes(s)) return "disputed";
  if (["cancelled", "canceled"].includes(s)) return "cancelled";
  if (["expired"].includes(s)) return "expired";
  if (["failed", "refused", "rejected"].includes(s)) return "failed";
  return "pending";
}

export function mayUpdatePaymentStatus(current: string, next: string) {
  if (current === next) return false;
  if (["refunded", "disputed"].includes(current)) return false;
  if (current === "approved") return ["refunded", "disputed"].includes(next);
  return true;
}
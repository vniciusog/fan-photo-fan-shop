import { describe, expect, it } from "vitest";
import { mapProviderStatus, mayUpdatePaymentStatus, pixAmountCents } from "@/lib/pix-pricing";

describe("Valor do Pix", () => {
  it("cobra R$ 68,78 pelo ventilador de coluna", () => expect(pixAmountCents(0, 1, 0)).toBe(6878));
  it("cobra R$ 46,98 pelo ventilador mesa e parede", () => expect(pixAmountCents(1, 1, 0)).toBe(4698));
  it("acrescenta R$ 21,90 no envio expresso", () => expect(pixAmountCents(0, 2, 1)).toBe(15946));
  it("só confirma pedido com pagamento aprovado", () => expect(mapProviderStatus("pending")).toBe("pending"));
  it("não reabre um pedido pago ao receber evento pendente atrasado", () => expect(mayUpdatePaymentStatus("approved", "pending")).toBe(false));
  it("não libera pedido reembolsado com aprovação antiga", () => expect(mayUpdatePaymentStatus("refunded", "approved")).toBe(false));
});
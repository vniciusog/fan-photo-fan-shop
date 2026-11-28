import { describe, expect, it } from "vitest";
import { shouldConfirmCheckoutExit } from "@/components/CheckoutExitDialog";

describe("Confirmação de saída da compra", () => {
  it("pede confirmação antes de abandonar uma compra em andamento", () => {
    expect(shouldConfirmCheckoutExit("/checkout", "/", false)).toBe(true);
  });
  it("não interrompe alterações dentro da mesma página", () => {
    expect(shouldConfirmCheckoutExit("/checkout", "/checkout", false)).toBe(false);
  });
  it("não impede a saída depois de concluir o pedido", () => {
    expect(shouldConfirmCheckoutExit("/checkout", "/", true)).toBe(false);
  });
});
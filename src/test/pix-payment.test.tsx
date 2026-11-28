import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PixPaymentDialog, type PixPayment } from "@/components/PixPaymentDialog";

const check = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => check }));
vi.mock("@/lib/pix.functions", () => ({ checkPixPayment: () => {} }));
vi.mock("qrcode", () => ({ default: { toDataURL: async () => "data:image/png;base64," } }));
const payment: PixPayment = { orderId: "b45949d2-b147-48dc-af22-dc3f2a75e875", status: "pending", amountCents: 6878, qrCode: "PIX_DE_TESTE_SEM_VALOR", qrImage: "", expiresAt: "" };

afterEach(() => vi.clearAllMocks());
describe("Confirmação do Pix", () => {
  it("não confirma enquanto a consulta retorna pendente", async () => {
    check.mockResolvedValue({ ...payment, status: "pending" });
    const onPaid = vi.fn();
    render(<PixPaymentDialog payment={payment} onPaid={onPaid} onClose={() => {}} />);
    await waitFor(() => expect(check).toHaveBeenCalledWith({ data: { orderId: payment.orderId } }));
    expect(onPaid).not.toHaveBeenCalled();
  });
  it("confirma somente após resposta aprovada", async () => {
    check.mockResolvedValue({ ...payment, status: "approved" });
    const onPaid = vi.fn();
    render(<PixPaymentDialog payment={payment} onPaid={onPaid} onClose={() => {}} />);
    await waitFor(() => expect(onPaid).toHaveBeenCalledTimes(1));
  });
  it("copia o código retornado pela cobrança", async () => {
    check.mockResolvedValue(payment);
    const copy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copy } });
    render(<PixPaymentDialog payment={payment} onPaid={() => {}} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Copiar código Pix" }));
    await waitFor(() => expect(copy).toHaveBeenCalledWith("PIX_DE_TESTE_SEM_VALOR"));
  });
});
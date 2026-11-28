import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestPixProvider } from "@/lib/pix.server";

describe("Falhas da FlevoPay", () => {
  beforeEach(() => {
    vi.stubEnv("LOVABLE_API_KEY", "test-gateway-key");
    vi.stubEnv("UDC_FLEVOPAY_API_KEY", "test-connection-key");
    vi.stubEnv("FLEVOPAY_API_KEY", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("identifica a recusa 400 do TenantBank sem expor dados privados", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "error", message: "Não foi possível processar seu pagamento.", acquirer: "TenantBank", customer: { document: "private-document" } }), { status: 400 })));
    await expect(requestPixProvider("/api/v1/transaction", { method: "POST" })).rejects.toThrow("A FlevoPay recusou a geração do Pix");
    expect(console.error).toHaveBeenCalledWith("FlevoPay request failed", { status: 400, message: "Não foi possível processar seu pagamento.", acquirer: "TenantBank", via: "gateway", server: null });
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private-document");
  });
  it("reconhece recusa mesmo com resposta HTTP 200", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "error", message: "Recusado" }), { status: 200 })));
    await expect(requestPixProvider("/api/v1/transaction")).rejects.toThrow("A FlevoPay recusou");
  });
  it("preserva o QR e o valor retornados em uma geração aceita", async () => {
    const payment = { status: "success", amount: 4698, qr_code: "test-qr", transaction_id: 123 };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(payment))));
    await expect(requestPixProvider("/api/v1/transaction")).resolves.toEqual(payment);
    expect(console.error).not.toHaveBeenCalled();
  });
});
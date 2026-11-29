import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { duckIdentifier, requestPixProvider } from "@/lib/pix.server";

describe("Pix pela DuckOficial", () => {
  beforeEach(() => {
    vi.stubEnv("DUCK_PUBLIC_KEY", "test-public");
    vi.stubEnv("DUCK_SECRET_KEY", "test-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("envia as duas chaves nos cabeçalhos", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ transactionId: "txn_1", status: "OK" })));
    vi.stubGlobal("fetch", fetchMock);
    await requestPixProvider("/gateway/pix/receive", { method: "POST" });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.duckoficial.com/api/v1/gateway/pix/receive");
    expect(fetchMock.mock.calls[0]?.[1].headers).toMatchObject({ "x-public-key": "test-public", "x-secret-key": "test-secret" });
  });
  it("recusa sem expor dados privados", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ statusCode: 400, errorCode: "VALIDATION_ERROR", message: "Dados inválidos", details: { field: "client.document", value: "private-document" } }), { status: 400 })));
    await expect(requestPixProvider("/gateway/pix/receive", { method: "POST" })).rejects.toThrow("A operadora recusou");
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private-document");
  });
  it("gera identificador aceito pela Duck (26 a 35 letras maiúsculas e números)", () => {
    expect(duckIdentifier("3f2b8c1e-0a4d-4e5f-9b6c-7d8e9f0a1b2c")).toMatch(/^[A-Z0-9]{26,35}$/);
  });
});

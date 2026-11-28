import { z } from "zod";
import { mapProviderStatus, mayUpdatePaymentStatus, PIX_PRODUCT_HASH, pixAmountCents } from "./pix-pricing";

const digits = (v: string) => v.replace(/\D/g, "");
const addressSchema = z.object({
  nome: z.string().trim().min(5).max(120), cpf: z.string().max(14), email: z.string().trim().email().max(160), telefone: z.string().max(20),
  cep: z.string().max(9), rua: z.string().trim().min(1).max(120), numero: z.string().trim().min(1).max(20), bairro: z.string().trim().min(1).max(120),
  complemento: z.string().max(120), referencia: z.string().max(120), cidade: z.string().trim().min(1).max(120), uf: z.string().trim().length(2),
});
const createSchema = z.object({ model: z.number().int().min(0).max(1), voltage: z.number().int().min(0).max(2), quantity: z.number().int().min(1).max(99), shipping: z.number().int().min(0).max(1), address: addressSchema });
const statusSchema = z.object({ orderId: z.string().uuid() });

function validCpf(v: string) {
  const c = digits(v); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (const n of [9, 10]) { let sum = 0; for (let i = 0; i < n; i++) sum += Number(c[i]) * (n + 1 - i); if (((sum * 10) % 11) % 10 !== Number(c[n])) return false; }
  return true;
}
async function sha256(v: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function token() { const b = crypto.getRandomValues(new Uint8Array(32)); return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c] ?? ""); }
export async function requestPixProvider(path: string, init: RequestInit = {}) {
  const direct = process.env["FLEVOPAY_API_KEY"];
  const lovable = process.env["LOVABLE_API_KEY"]; const key = process.env["UDC_FLEVOPAY_API_KEY"];
  let url: string; let auth: Record<string, string>;
  if (direct) { url = `https://pagamento-processador.org.ua${path}`; auth = { "X-API-Key": direct }; }
  else if (lovable && key) { url = `https://connector-gateway.lovable.dev/udc_flevopay${path}`; auth = { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": key }; }
  else throw new Error("Pagamento Pix indisponível");
  const res = await fetch(url, { ...init, redirect: "manual", headers: { ...auth, "Content-Type": "application/json", ...(init.headers ?? {}) } });
  const text = await res.text();
  let payload: Record<string, unknown> | null = null;
  try { const parsed: unknown = JSON.parse(text); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) payload = parsed as Record<string, unknown>; } catch { /* Handle malformed responses below. */ }
  if (!res.ok || payload?.["status"] === "error") {
    // Provider failure fields only: never log customer data, credentials or QR payloads.
    console.error("FlevoPay request failed", { status: res.status, message: typeof payload?.["message"] === "string" ? payload["message"] : typeof payload?.["error"] === "string" ? payload["error"] : "Resposta inválida", acquirer: typeof payload?.["acquirer"] === "string" ? payload["acquirer"] : null, via: direct ? "direct" : "gateway", server: res.headers.get("server"), ...(payload ? {} : { body: text.slice(0, 160) }) });
    if (res.status === 400 || res.status === 422 || payload?.["status"] === "error") throw new Error("A FlevoPay recusou a geração do Pix. Entre em contato com a loja para verificar o pagamento.");
    throw new Error("O serviço Pix está indisponível no momento. Entre em contato com a loja.");
  }
  if (!payload) throw new Error("Resposta inválida do Pix");
  return payload;
}
async function admin() { return (await import("@/integrations/supabase/client.server")).supabaseAdmin; }
async function scopeHash(create: boolean) {
  const { getCookie, setCookie } = await import("@tanstack/react-start/server");
  let value = getCookie("pix_checkout");
  if (!value && create) { value = token(); setCookie("pix_checkout", value, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 }); }
  if (!value) throw new Error("Pedido não encontrado");
  return sha256(value);
}
const view = (o: Record<string, unknown>) => ({ orderId: String(o["id"]), status: String(o["status"]), amountCents: Number(o["amount_cents"]), qrCode: o["qr_code"] ? String(o["qr_code"]) : "", qrImage: o["qr_image"] ? String(o["qr_image"]) : "", expiresAt: o["expires_at"] ? String(o["expires_at"]) : "" });

export async function createPixPaymentHandler(input: unknown) {
  const data = createSchema.parse(input);
  const a = data.address;
  if (a.nome.split(/\s+/).length < 2 || !validCpf(a.cpf) || digits(a.cep).length !== 8 || ![10, 11].includes(digits(a.telefone).length)) throw new Error("Revise os dados de entrega");
  const amount = pixAmountCents(data.model, data.quantity, data.shipping);
  const scope = await scopeHash(true);
  const cart = await sha256(JSON.stringify({ ...data, address: { ...a, cpf: digits(a.cpf), cep: digits(a.cep), telefone: digits(a.telefone) } }));
  const db = await admin();
  const existing = await db.from("pix_orders").select("*").eq("scope_hash", scope).eq("cart_hash", cart).maybeSingle();
  if (existing.error) throw new Error("Não foi possível consultar o pedido");
  if (existing.data) {
    if (["pending", "approved"].includes(existing.data.status)) return view(existing.data);
    throw new Error(existing.data.status === "creating" ? "Seu Pix ainda está sendo gerado. Aguarde antes de tentar novamente." : existing.data.status === "failed" ? "A geração anterior do Pix falhou. Entre em contato com a loja para verificar o pagamento." : "Esta cobrança não está disponível. Entre em contato com a loja antes de tentar novamente.");
  }
  const webhook = token();
  const inserted = await db.from("pix_orders").insert({ scope_hash: scope, cart_hash: cart, webhook_hash: await sha256(webhook), model: data.model, voltage: data.voltage, quantity: data.quantity, shipping: data.shipping, amount_cents: amount, address: a }).select("*").single();
  if (inserted.error || !inserted.data) throw new Error("Não foi possível criar o pedido");
  const { getRequestUrl } = await import("@tanstack/react-start/server");
  const origin = getRequestUrl().origin;
  const postback = origin.startsWith("https://") ? `${origin}/api/public/flevopay-webhook?order=${inserted.data.id}&token=${webhook}` : undefined;
  try {
    const p = await requestPixProvider("/api/v1/transaction", { method: "POST", body: JSON.stringify({ amount, description: data.model ? "Ventilador Mesa e Parede Polishop" : "Ventilador de Coluna Polishop", reference: inserted.data.id, productHash: PIX_PRODUCT_HASH, ...(postback ? { postback_url: postback } : {}), customer: { name: a.nome, email: a.email, document: digits(a.cpf), phone: digits(a.telefone) }, address: { street: a.rua, number: a.numero, complement: a.complemento, neighborhood: a.bairro, city: a.cidade, state: a.uf, zipcode: digits(a.cep) } }) });
    if (p["status"] !== "success" || !p["qr_code"] || !(p["transaction_id"] ?? p["id"]) || Number(p["amount"]) !== amount) throw new Error("Pix não gerado ou valor divergente");
    const updated = await db.from("pix_orders").update({ provider_id: String(p["transaction_id"] ?? p["id"]), qr_code: String(p["qr_code"]), qr_image: p["qr_code_base64"] ? String(p["qr_code_base64"]) : null, expires_at: p["expires_at"] ? String(p["expires_at"]) : null, updated_at: new Date().toISOString() }).eq("id", inserted.data.id).select("*").single();
    if (updated.error || !updated.data) throw new Error("Pix gerado, mas não foi salvo");
    if (updated.data.status === "creating") {
      const ready = await db.from("pix_orders").update({ status: "pending" }).eq("id", inserted.data.id).eq("status", "creating").select("*").maybeSingle();
      if (ready.data) return view(ready.data);
      const raced = await db.from("pix_orders").select("*").eq("id", inserted.data.id).single();
      if (raced.data) return view(raced.data);
    }
    return view(updated.data);
  } catch (e) { await db.from("pix_orders").update({ status: "failed", updated_at: new Date().toISOString() }).eq("id", inserted.data.id).eq("status", "creating"); throw e; }
}

export async function checkPixPaymentHandler(input: unknown) {
  const data = statusSchema.parse(input);
  const scope = await scopeHash(false); const db = await admin();
  const found = await db.from("pix_orders").select("*").eq("id", data.orderId).eq("scope_hash", scope).maybeSingle();
  if (!found.data) throw new Error("Pedido não encontrado");
  if (found.data.status !== "pending" || !found.data.provider_id) return view(found.data);
  const p = await requestPixProvider(`/api/v1/query?action=get_transaction&id=${encodeURIComponent(found.data.provider_id)}`);
  if (Number(p["amount"]) !== found.data.amount_cents || p["external_id"] !== found.data.id) throw new Error("Confirmação de pagamento divergente");
  const status = mapProviderStatus(p["status"]);
  if (!mayUpdatePaymentStatus(found.data.status, status)) return view(found.data);
  const updated = await db.from("pix_orders").update({ status, updated_at: new Date().toISOString() }).eq("id", found.data.id).eq("status", found.data.status).select("*").maybeSingle();
  if (updated.error) throw new Error("Não foi possível salvar a confirmação");
  if (updated.data) return view(updated.data);
  const latest = await db.from("pix_orders").select("*").eq("id", found.data.id).single();
  return view(latest.data ?? found.data);
}
import { z } from "zod";
import { mapProviderStatus, mayUpdatePaymentStatus, pixAmountCents } from "./pix-pricing";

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
const DUCK_BASE = "https://api.duckoficial.com/api/v1";
export async function requestPixProvider(path: string, init: RequestInit = {}) {
  const pub = process.env["DUCK_PUBLIC_KEY"]; const secret = process.env["DUCK_SECRET_KEY"];
  if (!pub || !secret) throw new Error("Pagamento Pix indisponível");
  const res = await fetch(`${DUCK_BASE}${path}`, { ...init, redirect: "manual", headers: { "x-public-key": pub, "x-secret-key": secret, "Content-Type": "application/json", ...(init.headers ?? {}) } });
  const text = await res.text();
  let payload: Record<string, unknown> | null = null;
  try { const parsed: unknown = JSON.parse(text); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) payload = parsed as Record<string, unknown>; } catch { /* Handle malformed responses below. */ }
  if (!res.ok || payload?.["success"] === false) {
    // Provider failure fields only: never log customer data, credentials or QR payloads.
    const details = payload?.["details"] && typeof payload["details"] === "object" ? payload["details"] as Record<string, unknown> : null;
    console.error("Duck request failed", { status: res.status, errorCode: typeof payload?.["errorCode"] === "string" ? payload["errorCode"] : null, message: typeof payload?.["message"] === "string" ? payload["message"] : "Resposta inválida", field: typeof details?.["field"] === "string" ? details["field"] : null });
    if (res.status === 400 || res.status === 409 || res.status === 422) throw new Error("A operadora recusou a geração do Pix. Revise os dados ou entre em contato com a loja.");
    throw new Error("O serviço Pix está indisponível no momento. Tente novamente em instantes.");
  }
  if (!payload) throw new Error("Resposta inválida do Pix");
  return payload;
}
/** Duck requires a 26-35 char uppercase alphanumeric identifier; the order UUID without hyphens has 32. */
export const duckIdentifier = (orderId: string) => orderId.replace(/-/g, "").toUpperCase();
export const toReais = (cents: number) => Math.round(cents) / 100;
/** Ask Duck for the real status of an order and save it; webhooks and polling both use this. */
export async function syncOrderStatus(order: { id: string; status: string; provider_id: string | null; amount_cents: number }) {
  if (order.status !== "pending" || !order.provider_id) return null;
  const p = await requestPixProvider(`/transactions?id=${encodeURIComponent(order.provider_id)}`);
  const t = (p["data"] && typeof p["data"] === "object" ? p["data"] : {}) as Record<string, unknown>;
  if (Math.round(Number(t["amount"]) * 100) !== order.amount_cents || (t["externalId"] && t["externalId"] !== duckIdentifier(order.id))) throw new Error("Confirmação de pagamento divergente");
  const status = mapProviderStatus(t["status"]);
  if (!mayUpdatePaymentStatus(order.status, status)) return null;
  const db = await admin();
  const updated = await db.from("pix_orders").update({ status, updated_at: new Date().toISOString() }).eq("id", order.id).eq("status", order.status).select("*").maybeSingle();
  if (updated.error) throw new Error("Não foi possível salvar a confirmação");
  return updated.data;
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
  // A failed attempt that never produced a Pix charge may be retried with the same cart.
  if (existing.data?.status === "failed" && !existing.data.provider_id) { await db.from("pix_orders").delete().eq("id", existing.data.id).eq("status", "failed"); existing.data = null; }
  if (existing.data) {
    if (["pending", "approved"].includes(existing.data.status)) return view(existing.data);
    throw new Error(existing.data.status === "creating" ? "Seu Pix ainda está sendo gerado. Aguarde antes de tentar novamente." : existing.data.status === "failed" ? "A geração anterior do Pix falhou. Entre em contato com a loja para verificar o pagamento." : "Esta cobrança não está disponível. Entre em contato com a loja antes de tentar novamente.");
  }
  const webhook = token();
  const inserted = await db.from("pix_orders").insert({ scope_hash: scope, cart_hash: cart, webhook_hash: await sha256(webhook), model: data.model, voltage: data.voltage, quantity: data.quantity, shipping: data.shipping, amount_cents: amount, address: a }).select("*").single();
  if (inserted.error || !inserted.data) throw new Error("Não foi possível criar o pedido");
  const { getRequestUrl } = await import("@tanstack/react-start/server");
  const origin = getRequestUrl().origin;
  const postback = origin.startsWith("https://") ? `${origin}/api/public/duck-webhook?order=${inserted.data.id}&token=${webhook}` : undefined;
  try {
    const name = data.model ? "Ventilador Mesa e Parede Polishop" : "Ventilador de Coluna Polishop";
    const unit = pixAmountCents(data.model, 1, 0);
    const products = [{ id: data.model ? "ventilador-mesa-parede" : "ventilador-coluna", name, quantity: data.quantity, price: toReais(unit) }, ...(data.shipping ? [{ id: "envio-expresso", name: "Envio expresso", quantity: 1, price: toReais(amount - unit * data.quantity) }] : [])];
    const p = await requestPixProvider("/gateway/pix/receive", { method: "POST", body: JSON.stringify({ identifier: duckIdentifier(inserted.data.id), amount: toReais(amount), client: { name: a.nome, email: a.email, document: digits(a.cpf), phone: digits(a.telefone) }, products, ...(postback ? { callbackUrl: postback } : {}), ...(origin.startsWith("http") ? { originUrl: `${origin}/checkout` } : {}) }) });
    const pix = (p["pix"] && typeof p["pix"] === "object" ? p["pix"] : {}) as Record<string, unknown>;
    if (!p["transactionId"] || typeof pix["code"] !== "string" || !pix["code"]) throw new Error("Pix não gerado");
    const img = typeof pix["image"] === "string" && pix["image"] ? pix["image"] : typeof pix["base64"] === "string" && pix["base64"] ? (pix["base64"].startsWith("data:") ? pix["base64"] : `data:image/png;base64,${pix["base64"]}`) : null;
    const updated = await db.from("pix_orders").update({ provider_id: String(p["transactionId"]), qr_code: pix["code"], qr_image: img, updated_at: new Date().toISOString() }).eq("id", inserted.data.id).select("*").single();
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
  const updated = await syncOrderStatus(found.data);
  if (updated) return view(updated);
  const latest = await db.from("pix_orders").select("*").eq("id", found.data.id).single();
  return view(latest.data ?? found.data);
}

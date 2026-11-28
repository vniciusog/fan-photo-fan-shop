import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { mapProviderStatus, mayUpdatePaymentStatus, PIX_PRODUCT_HASH } from "@/lib/pix-pricing";

async function sha256(v: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function same(a: string, b: string) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const query = z.object({ order: z.string().uuid(), token: z.string().min(40).max(64) });
const body = z.object({ transaction_id: z.union([z.string(), z.number()]).optional(), external_id: z.string().optional(), status: z.string().max(40), amount: z.number().int().optional(), product: z.object({ hash: z.string().optional() }).passthrough().optional() }).passthrough();

export const Route = createFileRoute("/api/public/flevopay-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const url = new URL(request.url); const q = query.safeParse({ order: url.searchParams.get("order"), token: url.searchParams.get("token") });
    if (!q.success) return Response.json({ error: "invalid" }, { status: 401 });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const found = await supabaseAdmin.from("pix_orders").select("id,webhook_hash,provider_id,amount_cents,status").eq("id", q.data.order).maybeSingle();
    if (!found.data || !same(found.data.webhook_hash, await sha256(q.data.token))) return Response.json({ error: "invalid" }, { status: 401 });
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
    const p = parsed.data;
    if (p.external_id !== found.data.id || (p.transaction_id && found.data.provider_id && String(p.transaction_id) !== found.data.provider_id) || p.amount !== found.data.amount_cents || (p.product?.hash && p.product.hash !== PIX_PRODUCT_HASH)) return Response.json({ error: "mismatch" }, { status: 400 });
    const status = mapProviderStatus(p.status);
    if (mayUpdatePaymentStatus(found.data.status, status)) {
      const updated = await supabaseAdmin.from("pix_orders").update({ status, updated_at: new Date().toISOString() }).eq("id", found.data.id).eq("status", found.data.status);
      if (updated.error) return Response.json({ error: "unavailable" }, { status: 503 });
    }
    return Response.json({ received: true });
  } } },
});
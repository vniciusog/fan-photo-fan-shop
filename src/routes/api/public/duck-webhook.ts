import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

async function sha256(v: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function same(a: string, b: string) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const query = z.object({ order: z.string().uuid(), token: z.string().min(40).max(64) });

// Duck payment notice. The per-order token proves the caller; the status itself is re-read from Duck, never taken from the body.
export const Route = createFileRoute("/api/public/duck-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const url = new URL(request.url); const q = query.safeParse({ order: url.searchParams.get("order"), token: url.searchParams.get("token") });
    if (!q.success) return Response.json({ error: "invalid" }, { status: 401 });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const found = await supabaseAdmin.from("pix_orders").select("id,webhook_hash,provider_id,amount_cents,status").eq("id", q.data.order).maybeSingle();
    if (!found.data || !same(found.data.webhook_hash, await sha256(q.data.token))) return Response.json({ error: "invalid" }, { status: 401 });
    try {
      const { syncOrderStatus } = await import("@/lib/pix.server");
      await syncOrderStatus(found.data);
    } catch { return Response.json({ error: "unavailable" }, { status: 503 }); }
    return Response.json({ received: true });
  } } },
});

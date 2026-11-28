import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, MapPin, Zap, Minus, Plus, Trash2, Truck, Check, CreditCard } from "lucide-react";
import { models, volts, brl } from "@/data/models";
import pixIcon from "@/assets/pix.png.asset.json";
import { AddressSheet, type Address } from "@/components/AddressSheet";
import { CheckoutExitDialog } from "@/components/CheckoutExitDialog";
import { PixPaymentDialog, type PixPayment } from "@/components/PixPaymentDialog";
import { createPixPayment } from "@/lib/pix.functions";
import { Button } from "@/components/ui/button";

type Search = { m?: number; v?: number; q?: number };
const num = (x: unknown, max: number, d: number) => { const n = Number(x); return Number.isInteger(n) && n >= 0 && n <= max ? n : d; };

export const Route = createFileRoute("/checkout")({
  validateSearch: (s: Record<string, unknown>): Search => ({ m: num(s['m'], 1, 0), v: num(s['v'], 2, 2), q: Math.max(1, num(s['q'], 99, 1)) }),
  head: () => ({
    meta: [
      { title: "Finalizar compra | Ventilador Polishop" },
      { name: "description", content: "Finalize a compra do seu ventilador Polishop com frete grátis." },
      { property: "og:title", content: "Finalizar compra | Ventilador Polishop" },
      { property: "og:description", content: "Escolha o envio e pague com Pix." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Checkout,
});

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`mx-3 rounded-2xl bg-background p-4 ${className}`}>{children}</section>;
}

function Checkout() {
  const s = Route.useSearch();
  const p = models[s.m ?? 0] ?? models[0];
  const [q, setQ] = useState(s.q ?? 1);
  const [ship, setShip] = useState(0);
  const [pay, setPay] = useState(0);
  const [addr, setAddr] = useState<Address | null>(null);
  const [editing, setEditing] = useState(false);
  const [done, setDone] = useState(false);
  const [pixOnly, setPixOnly] = useState(false);
  const [payment, setPayment] = useState<PixPayment | null>(null);
  const [showPix, setShowPix] = useState(false);
  const [creatingPix, setCreatingPix] = useState(false);
  const [pixError, setPixError] = useState("");
  const generatePix = useServerFn(createPixPayment);
  const paid = useCallback(() => { setDone(true); setShowPix(false); }, []);
  useEffect(() => { if (!pixOnly) return; const t = setTimeout(() => setPixOnly(false), 2500); return () => clearTimeout(t); }, [pixOnly]);
  const hasAddr = !!addr;
  const total = (p?.price ?? 0) * q + (ship ? 21.9 : 0);

  async function placeOrder() {
    if (!addr) { setEditing(true); return; }
    if (pay) { setPixOnly(true); return; }
    if (creatingPix) return;
    setCreatingPix(true); setPixError("");
    try {
      const result = await generatePix({ data: { model: s.m ?? 0, voltage: s.v ?? 2, quantity: q, shipping: ship, address: addr } });
      setPayment(result);
      if (result.status === "approved") paid(); else setShowPix(true);
    } catch (e) { setPixError(e instanceof Error ? e.message : "Não foi possível gerar o Pix. Tente novamente."); }
    finally { setCreatingPix(false); }
  }
  if (!p) return null;

  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-28">
      <CheckoutExitDialog completed={done} />
      <header className="sticky top-0 z-20 flex items-center border-b bg-background px-3 py-3">
        <Link to="/" aria-label="Voltar"><ChevronLeft className="h-6 w-6" /></Link>
        <h1 className="flex-1 text-center text-lg font-bold">Finalizar compra</h1>
        <span className="w-6" />
      </header>

      <Card className="mt-3">
        <button className="flex w-full items-start gap-3 text-left" onClick={() => setEditing(true)}>
          <MapPin className="mt-0.5 h-5 w-5 shrink-0" />
          <span className="flex-1">
            {addr ? <><b>{addr.nome}</b> · CPF {addr.cpf}<br />{addr.rua}, {addr.numero}{addr.complemento && ` – ${addr.complemento}`}<br />{addr.bairro && `${addr.bairro}, `}{addr.cidade}/{addr.uf} · {addr.cep}</> : <>Preencher endereço de entrega<br />Obrigatório para finalizar o pedido</>}
          </span>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </button>
        {!addr && <p className="mt-3 rounded-xl bg-muted p-3 text-sm text-muted-foreground">Informe seus dados de entrega antes de fazer o pedido</p>}
      </Card>

      <div className="mx-3 my-3 h-1 bg-[repeating-linear-gradient(90deg,var(--success)_0_16px,transparent_16px_24px,var(--brand)_24px_40px,transparent_40px_48px)]" />

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Polishop Store</h2>
          <span className="flex items-center text-sm text-muted-foreground">Adicionar nota <ChevronRight className="h-4 w-4" /></span>
        </div>
        <div className="flex gap-3">
          <img src={p.img} alt={p.short} className="h-20 w-20 shrink-0 rounded-xl border object-contain" />
          <div className="flex-1 text-sm">
            <p className="font-bold">{p.name}</p>
            <p className="text-muted-foreground">({p.short} - {volts[s.v ?? 2]})</p>
            <p className="mt-1 flex items-center gap-1 font-bold text-brand"><Zap className="h-4 w-4 fill-current" />Oferta Relâmpago</p>
            <p className="mt-1 flex items-center gap-2">
              <b className="text-xl text-brand">R$ {brl(p.price)}</b>
              <s className="text-muted-foreground">R$ {brl(p.old)}</s>
              <span className="rounded bg-brand-soft px-1.5 font-bold text-brand">-{p.off}%</span>
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-4 rounded-full border px-3 py-1.5">
                <button aria-label="Diminuir" onClick={() => setQ(Math.max(1, q - 1))}><Minus className="h-4 w-4" /></button>
                <b>{q}</b>
                <button aria-label="Aumentar" onClick={() => setQ(Math.min(99, q + 1))}><Plus className="h-4 w-4" /></button>
              </div>
              <Link to="/" aria-label="Remover"><Trash2 className="h-5 w-5 text-muted-foreground" /></Link>
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-3">
        <h2 className="mb-2 text-lg font-bold">Método de envio</h2>
        {[
          { icon: <Truck className="h-6 w-6 text-success" />, t: "Econômico", d: <span className="text-sm text-muted-foreground">Receba em 2 a 3 dias úteis</span>, price: <><s className="text-sm text-muted-foreground">R$ 14,90</s> <b className="text-success">Grátis</b></> },
          { icon: <Zap className="h-6 w-6 fill-brand text-brand" />, t: "Expresso", d: <span className="rounded bg-brand-soft px-2 py-0.5 text-sm font-bold text-brand">Chega hoje</span>, price: <b>R$ 21,90</b> },
        ].map((o, i) => (
          <button key={i} onClick={() => setShip(i)} className={`flex w-full items-center gap-3 py-3 text-left ${i ? "border-t" : ""}`}>
            {o.icon}
            <span className="flex-1"><b className="block">{o.t}</b>{o.d}</span>
            <span>{o.price}</span>
            <span className={`grid h-6 w-6 place-items-center rounded-full border-2 ${ship === i ? "border-brand bg-brand" : ""}`}>{ship === i && <span className="h-2 w-2 rounded-full bg-background" />}</span>
          </button>
        ))}
      </Card>

      <Card className="mt-3">
        <h2 className="mb-3 text-lg font-bold">Como você quer pagar?</h2>
        {[
          { t: "Pix", icon: <img src={pixIcon.url} alt="Pix" className="h-6 w-6" />, extra: <span className="mt-2 inline-block rounded bg-brand-soft px-2 py-1 text-sm font-bold text-brand">Aprovação na hora</span> },
          { t: "Cartão de crédito", icon: <CreditCard className="h-5 w-5" />, extra: null },
        ].map((o, i) => (
          <button key={i} onClick={() => (i ? setPixOnly(true) : setPay(0))} className={`mb-3 flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left ${pay === i ? "border-brand bg-brand-soft/40" : ""}`}>
            {o.icon}
            <span className="flex-1"><b className="block text-lg">{o.t}</b>{o.extra}</span>
            <span className={`grid h-6 w-6 place-items-center rounded-full border-2 ${pay === i ? "border-brand bg-brand text-primary-foreground" : ""}`}>{pay === i && <Check className="h-4 w-4" />}</span>
          </button>
        ))}
      </Card>

      <Card className="mt-3 text-sm text-muted-foreground">
        Ao fazer um pedido, você concorda com <b className="text-foreground">Termos de uso e venda</b> e reconhece que leu e concordou com a <b className="text-foreground">Política de privacidade</b>.
      </Card>

      {pixOnly && (
        <div role="alert" className="fixed inset-x-0 top-3 z-50 mx-auto flex w-[calc(100%-1.5rem)] max-w-[26.5rem] items-center gap-3 rounded-2xl bg-background px-5 py-4 shadow-lg">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-foreground text-sm font-bold text-background">!</span>
          <span className="font-semibold">Promoção válida somente no Pix.</span>
        </div>
      )}
      {editing && <AddressSheet initial={addr} onClose={() => setEditing(false)} onSave={(a) => { setAddr(a); setEditing(false); }} />}
      {showPix && payment && <PixPaymentDialog payment={payment} onClose={() => setShowPix(false)} onPaid={paid} />}
      {pixError && <p role="alert" className="mx-3 mt-3 rounded border border-brand bg-background p-3 text-sm text-brand">{pixError}</p>}

      {done && (
        <div className="fixed inset-0 z-50 mx-auto grid max-w-md place-items-center bg-foreground/50 p-6" onClick={() => setDone(false)}>
          <div className="rounded-2xl bg-background p-6 text-center">
            <p className="text-lg font-bold">Pedido confirmado!</p>
            <p className="mt-2 text-sm text-muted-foreground">Pagamento Pix confirmado de R$ {brl((payment?.amountCents ?? total * 100) / 100)}. Entrega em 2 a 3 dias úteis, com nota fiscal.</p>
            {payment && <p className="mt-3 break-all text-xs text-muted-foreground">Pedido: {payment.orderId}</p>}
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-md items-center gap-3 border-t bg-background px-4 py-3">
        <div>
          <p className="text-sm font-bold">Total ({q} {q > 1 ? "itens" : "item"})</p>
          <p className="text-xl font-bold text-brand">R$ {brl(total)}</p>
        </div>
        <Button
          onClick={placeOrder}
          disabled={creatingPix}
          className="h-auto flex-1 flex-col gap-0 rounded-full bg-brand py-2.5 text-primary-foreground hover:bg-brand/90"
        >
          <span className="block text-lg font-bold">{creatingPix ? "Gerando Pix..." : "Fazer pedido"}</span>
          <span className="block text-xs">{ship ? "Envio expresso" : "Frete grátis"}</span>
        </Button>
      </div>
    </div>
  );
}

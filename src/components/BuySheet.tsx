import { useState } from "react";
import { X, Minus, Plus, Truck, Zap, Maximize2 } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { models, volts, brl } from "@/data/models";

export function BuySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [m, setM] = useState(0);
  const [v, setV] = useState(2);
  const [q, setQ] = useState(1);
  const nav = useNavigate();
  if (!open) return null;
  const s = models[m]!;
  const [int, cents] = brl(s.price).split(",");
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col justify-end bg-foreground/50" onClick={onClose}>
      <div className="max-h-[90vh] overflow-y-auto rounded-t-3xl bg-background" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-3 p-4">
          <img src={s.img} alt={s.short} className="h-24 w-24 rounded-xl border object-contain" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="rounded bg-brand px-1.5 py-0.5 text-sm font-bold text-primary-foreground">-{s.off}%</span>
              <span className="text-brand">R$ <b className="text-3xl">{int}</b>,{cents}</span>
            </div>
            <p className="text-sm text-muted-foreground line-through">R$ {brl(s.old)}</p>
            <div className="mt-1 flex gap-2 text-xs font-semibold">
              <span className="flex items-center gap-1 rounded bg-success-soft px-2 py-1 text-success"><Truck className="h-3.5 w-3.5" />Frete grátis</span>
              <span className="flex items-center gap-1 rounded bg-brand-soft px-2 py-1 text-brand"><Zap className="h-3.5 w-3.5" />Economize R$ {brl(s.old - s.price)}</span>
            </div>
          </div>
          <button aria-label="Fechar" onClick={onClose} className="self-start"><X className="h-6 w-6 text-muted-foreground" /></button>
        </div>
        <div className="px-4">
          <h3 className="mb-2 font-bold tracking-widest">MODELO (2)</h3>
          <div className="flex gap-2">
            {models.map((x, i) => (
              <button key={i} onClick={() => setM(i)} className={`relative w-36 overflow-hidden rounded-xl border-2 text-center ${i === m ? "border-brand" : "border-border"}`}>
                <span className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-background shadow"><Maximize2 className="h-3 w-3" /></span>
                <img src={x.img} alt="" className="aspect-square w-full bg-background object-contain" />
                <div className="bg-muted p-2">
                  <p className={`truncate text-sm ${i === m ? "text-brand" : ""}`}>{x.short}</p>
                  <p className="text-xs text-muted-foreground line-through">R$ {brl(x.old)}</p>
                  <p className="font-bold text-brand">R$ {brl(x.price)}</p>
                </div>
              </button>
            ))}
          </div>
          <h3 className="mb-2 mt-5 font-bold tracking-widest">VOLTAGEM</h3>
          <div className="flex gap-3">
            {volts.map((x, i) => (
              <button key={x} onClick={() => setV(i)} className={`rounded-xl border px-4 py-2.5 font-semibold ${i === v ? "border-brand bg-brand-soft text-brand" : "bg-muted"}`}>{x}</button>
            ))}
          </div>
          <div className="my-5 flex items-center justify-between">
            <h3 className="font-bold tracking-widest">QUANTIDADE</h3>
            <div className="flex items-center gap-4">
              <button aria-label="Diminuir" onClick={() => setQ(Math.max(1, q - 1))} className="grid h-9 w-9 place-items-center rounded-full border"><Minus className="h-4 w-4" /></button>
              <b>{q}</b>
              <button aria-label="Aumentar" onClick={() => setQ(q + 1)} className="grid h-9 w-9 place-items-center rounded-full border"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
        <div className="flex gap-3 border-t p-4">
          <button onClick={() => nav({ to: "/checkout", search: { m, v, q } })} className="flex-1 rounded-full border-2 border-brand py-3 font-bold text-brand">Adicionar</button>
          <button onClick={() => nav({ to: "/checkout", search: { m, v, q } })} className="flex-1 rounded-full bg-brand py-3 font-bold text-primary-foreground">Comprar agora</button>
        </div>
      </div>
    </div>
  );
}

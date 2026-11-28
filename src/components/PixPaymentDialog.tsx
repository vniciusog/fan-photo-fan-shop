import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CheckCircle2, Copy, Loader2, X } from "lucide-react";
import QRCode from "qrcode";
import { useServerFn } from "@tanstack/react-start";
import { checkPixPayment } from "@/lib/pix.functions";
import { Button } from "@/components/ui/button";
import { brl } from "@/data/models";

export type PixPayment = { orderId: string; status: string; amountCents: number; qrCode: string; qrImage: string; expiresAt: string };

export function PixPaymentDialog({ payment, onClose, onPaid }: { payment: PixPayment; onClose: () => void; onPaid: () => void }) {
  const [image, setImage] = useState(payment.qrImage);
  const [status, setStatus] = useState(payment.status);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const check = useServerFn(checkPixPayment);
  useEffect(() => { if (!payment.qrImage && payment.qrCode) void QRCode.toDataURL(payment.qrCode, { width: 280, margin: 2 }).then(setImage).catch(() => setError("Use o código Pix copia e cola.")); }, [payment.qrCode, payment.qrImage]);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const result = await check({ data: { orderId: payment.orderId } });
        if (!active) return;
        setStatus(result.status); setError("");
        if (result.status === "approved") { onPaid(); return; }
        if (result.status !== "pending") return;
      } catch { if (active) setError("Não foi possível conferir o pagamento. Tentaremos novamente."); }
      if (active) timer = setTimeout(poll, 3000);
    };
    void poll();
    return () => { active = false; clearTimeout(timer); };
  }, [check, payment.orderId, onPaid]);
  async function copy() { try { await navigator.clipboard.writeText(payment.qrCode); setCopied(true); } catch { setError("Selecione o código abaixo para copiar."); } }
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/70" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-background p-5 text-center shadow-lg">
          <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Fechar Pix" className="absolute right-2 top-2"><X /></Button></Dialog.Close>
          <Dialog.Title className="pr-6 text-xl font-bold">Pagar com Pix</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">Escaneie o QR Code ou copie o código no aplicativo do seu banco.</Dialog.Description>
          <p className="mt-4 text-2xl font-bold text-brand">R$ {brl(payment.amountCents / 100)}</p>
          {image && <img src={image} alt="QR Code para pagamento Pix" className="mx-auto my-3 aspect-square w-52 max-w-full rounded border object-contain" />}
          <textarea aria-label="Código Pix copia e cola" readOnly value={payment.qrCode} onFocus={(e) => e.target.select()} className="h-16 w-full resize-none rounded border bg-muted p-2 text-xs" />
          <Button onClick={copy} className="mt-3 h-11 w-full bg-brand text-primary-foreground hover:bg-brand/90">{copied ? <CheckCircle2 /> : <Copy />}{copied ? "Código copiado" : "Copiar código Pix"}</Button>
          <p role="status" className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">{status === "pending" && <Loader2 className="h-4 w-4 animate-spin" />}{status === "pending" ? "Aguardando pagamento" : status === "approved" ? "Pagamento confirmado" : "Esta cobrança não está mais disponível"}</p>
          {error && <p role="alert" className="mt-2 text-sm text-brand">{error}</p>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
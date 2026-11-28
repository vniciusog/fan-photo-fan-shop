import { useCallback } from "react";
import { useBlocker } from "@tanstack/react-router";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Flame, Tag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function shouldConfirmCheckoutExit(currentPath: string, nextPath: string, completed: boolean) {
  return !completed && currentPath === "/checkout" && nextPath !== "/checkout";
}

export function CheckoutExitDialog({ completed }: { completed: boolean }) {
  const shouldBlockFn = useCallback(({ current, next }: { current: { pathname: string }; next: { pathname: string } }) =>
    shouldConfirmCheckoutExit(current.pathname, next.pathname, completed), [completed]);
  const blocker = useBlocker({ shouldBlockFn, withResolver: true, enableBeforeUnload: !completed, disabled: completed });

  return (
    <DialogPrimitive.Root open={blocker.status === "blocked"} onOpenChange={(open) => { if (!open) blocker.reset?.(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-background p-5 shadow-lg focus:outline-none sm:p-6">
          <DialogPrimitive.Title className="text-center text-xl font-extrabold leading-snug">Espere! Sua promoção está aqui <Flame aria-hidden="true" className="inline h-6 w-6 fill-brand text-brand" /></DialogPrimitive.Title>
          <div className="mt-5 space-y-3 border-y border-brand/20 bg-brand-soft px-3 py-4 text-brand">
            <p className="flex items-center gap-2 font-bold"><Tag className="h-5 w-5 shrink-0" />Oferta do ventilador selecionado</p>
            <p className="flex items-center gap-2 text-sm"><Truck className="h-5 w-5 shrink-0" />Frete grátis no envio econômico</p>
          </div>
          <DialogPrimitive.Description className="mt-5 text-center text-base leading-relaxed text-muted-foreground">Quer continuar sua compra? Seu produto e os dados preenchidos continuam nesta tela enquanto você permanece aqui.</DialogPrimitive.Description>
          <div className="mt-6 flex flex-col gap-3">
            <Button onClick={() => blocker.reset?.()} className="h-auto min-h-12 w-full whitespace-normal bg-brand px-4 py-3 text-base font-bold text-primary-foreground hover:bg-brand/90">Garantir minha promoção agora</Button>
            <Button variant="ghost" onClick={() => blocker.proceed?.()} className="h-auto min-h-11 w-full whitespace-normal text-muted-foreground">Sair da compra</Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
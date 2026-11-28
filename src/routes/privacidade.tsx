import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { saveChoices } from "@/lib/consent";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [
    { title: "Privacidade e publicidade | Ventilador Shop" },
    { name: "description", content: "Informações sobre o pixel TikTok e suas opções de privacidade." },
    { property: "og:title", content: "Privacidade | Ventilador Shop" },
    { property: "og:description", content: "Saiba como desativar a medição de publicidade neste navegador." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Privacy,
});

function Privacy() {
  const [rejected, setRejected] = useState(false);
  return <main className="mx-auto min-h-screen max-w-md space-y-5 bg-background px-4 py-8 pb-40 text-foreground">
    <Button asChild variant="outline"><Link to="/">Voltar à loja</Link></Button>
    <h1 className="text-2xl font-bold">Privacidade e publicidade</h1>
    <p>Usamos o pixel do TikTok para medir visitas relacionadas a anúncios, melhorar sua entrega e formar públicos de publicidade. Ele pode compartilhar com o TikTok páginas visitadas, informações do navegador e dispositivo, endereço IP e identificadores de cookies e anúncios.</p>
    <p>Esta instalação envia somente visitas de página. Não incluímos nome, CPF, e-mail, telefone ou endereço de entrega nos eventos, nem enviamos confirmação de compra.</p>
    <p>O pixel fica desligado na União Europeia, Espaço Econômico Europeu, Reino Unido, Suíça e Canadá, ou quando não conseguimos confirmar a localização. Fora dessas regiões, pode funcionar, exceto quando você recusar ou seu navegador enviar o sinal de privacidade Global Privacy Control.</p>
    <p>Você pode recusar a publicidade neste navegador a qualquer momento. A recusa é guardada localmente e interrompe novos envios; se o pixel já foi carregado, comunicamos a retirada ao TikTok. O TikTok informa que também exclui os dados históricos associados à retirada.</p>
    <Button variant="outline" className="w-full" onClick={() => { saveChoices({ advertising: "denied" }); setRejected(true); }}>Desativar publicidade neste navegador</Button>
    {rejected && <p role="status">Publicidade desativada neste navegador.</p>}
    <p>A contagem de visitas da plataforma é separada do pixel. Os dados de entrega são usados para processar o pedido e o pagamento Pix.</p>
    <a className="text-link underline" href="https://www.tiktok.com/legal/page/row/privacy-policy/pt-BR" target="_blank" rel="noreferrer">Política de privacidade do TikTok</a>
  </main>;
}
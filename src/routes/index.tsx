import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X, Search, Share2, ShoppingCart, MoreVertical, CreditCard, ChevronRight, ChevronDown, Ticket, Bookmark, Star, LayoutGrid, Wallet, ShieldCheck, Check, Store, MessageCircle, Truck } from "lucide-react";
import fan from "@/assets/ventilador.jpg.asset.json";
import g3688 from "@/assets/galeria/v3688.jpg.asset.json";
import g3690 from "@/assets/galeria/v3690.jpg.asset.json";
import g3691 from "@/assets/galeria/v3691.jpg.asset.json";
import g3692 from "@/assets/galeria/v3692.jpg.asset.json";
import g3693 from "@/assets/galeria/v3693.jpg.asset.json";
import g3694 from "@/assets/galeria/v3694.jpg.asset.json";
import g3695 from "@/assets/galeria/v3695.jpg.asset.json";
import g3696 from "@/assets/galeria/v3696.jpg.asset.json";
import g3697 from "@/assets/galeria/v3697.jpg.asset.json";
const gallery = [fan, g3688, g3690, g3691, g3692, g3693, g3694, g3695, g3696, g3697];
import { BuySheet } from "@/components/BuySheet";
import { models } from "@/data/models";
import { productFaqs } from "@/data/product";
import { ProductReviews } from "@/components/ProductReviews";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ventilador de Coluna Polishop 180W 8 Pás 40cm | Oferta" },
      { name: "description", content: "Ventilador de Coluna Polishop 180W, 8 pás, 3 velocidades, silencioso. Frete grátis e 80% de desconto." },
      { property: "og:title", content: "Ventilador de Coluna Polishop 180W 8 Pás" },
      { property: "og:description", content: "Oferta com 80% de desconto e frete grátis." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function useCountdown(start: number) {
  const [s, setS] = useState(start);
  useEffect(() => {
    const t = setInterval(() => setS((v) => (v > 0 ? v - 1 : start)), 1000);
    return () => clearInterval(t);
  }, [start]);
  const f = (n: number) => String(n).padStart(2, "0");
  return `${f(Math.floor(s / 3600))}:${f(Math.floor((s % 3600) / 60))}:${f(s % 60)}`;
}

const tabs = ["Visão geral", "Avaliações", "Descrição", "Recomendações"];

function Index() {
  const [sheet, setSheet] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const time = useCountdown(246);
  const [showBar, setShowBar] = useState(true);
  const title = "Ventilador de Coluna Polishop 180W 8 Pás 40cm 3 Velocidades Silencioso";

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-40">
      <header className="sticky top-0 z-20 bg-background">
        <div className="flex items-center gap-3 px-3 py-2">
          <X className="h-6 w-6 shrink-0" />
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-muted px-3 py-2 text-muted-foreground">
            <Search className="h-4 w-4 shrink-0" />
            <span className="truncate text-sm">Ventilador de Coluna Polishop</span>
          </div>
          <Share2 className="h-5 w-5 shrink-0" />
          <ShoppingCart className="h-5 w-5 shrink-0" />
          <MoreVertical className="h-5 w-5 shrink-0" />
        </div>
        <nav aria-label="Seções do produto" className="flex gap-5 overflow-x-auto border-b px-3 text-sm">
          {tabs.map((t, i) => (
            <Button key={t} asChild variant="ghost" className={`h-auto shrink-0 rounded-none px-0 py-2 ${i === activeTab ? "border-b-2 border-foreground font-bold" : "text-muted-foreground"}`}>
              <a href={`#${i}`} onClick={() => setActiveTab(i)} aria-current={i === activeTab ? "location" : undefined}>{t}</a>
            </Button>
          ))}
        </nav>
      </header>

      <section id="0" className="scroll-mt-28">
        <div className="flex snap-x snap-mandatory overflow-x-auto">
          {gallery.map((g, i) => (
            <img key={i} src={g.url} alt={`${title} - foto ${i + 1}`} className="aspect-square w-full shrink-0 snap-center object-contain" loading={i ? "lazy" : "eager"} />
          ))}
        </div>
      </section>

      <section className="bg-price flex items-start justify-between px-3 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-brand px-1.5 py-0.5 text-sm font-bold text-primary-foreground">-80%</span>
            <span className="font-bold text-brand">R$ <span className="text-3xl">68</span>,78</span>
            <Ticket className="h-4 w-4 text-brand" />
          </div>
          <p className="text-sm text-muted-foreground line-through">R$ 299,90</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">Apenas para novos clientes</p>
          <p className="text-muted-foreground">Termina em {time}</p>
        </div>
      </section>

      <section className="space-y-3 px-3 py-3">
        <div className="flex items-center gap-2 text-sm"><CreditCard className="h-4 w-4" /> 12x de R$ 5,73 <ChevronRight className="h-4 w-4 text-brand" /></div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-brand-soft px-2 py-1 text-brand">Desconto de R$ 2</span>
          <span className="rounded bg-brand-soft px-2 py-1 text-brand">Compre R$ 100 e ganhe R$ 10</span>
        </div>
        <div className="flex gap-3">
          <h1 className="flex-1 font-bold leading-snug"><span className="mr-1 rounded bg-brand px-1 text-xs text-primary-foreground">4.7</span>{title}</h1>
          <Bookmark className="h-5 w-5 shrink-0" />
        </div>
        <div className="flex items-center gap-1 text-sm">
          <Star className="h-4 w-4 fill-star text-star" /> <b>4.7</b> <span className="text-link">(1306)</span>
          <span className="mx-1 text-border">|</span><span className="text-muted-foreground">7.3K Vendidos</span>
        </div>
      </section>

      <div className="divide-y border-t">
        <Row>
          <div>
            <div className="flex items-center gap-2 text-sm"><span className="rounded bg-success-soft px-2 py-1 text-success">Frete grátis</span><span className="text-muted-foreground line-through">R$ 12,00</span></div>
            <p className="mt-2 text-sm">Entrega em 2 a 3 dias úteis</p>
          </div>
        </Row>
        <button type="button" onClick={() => setSheet(true)} aria-label="Escolher modelo e voltagem" className="flex w-full items-center gap-2 px-3 py-3 text-left">
          <LayoutGrid className="h-5 w-5 shrink-0" />
          {models.map((x) => <img key={x.short} src={x.img} alt={x.short} className="h-10 w-10 shrink-0 rounded border object-contain" />)}
          <span className="flex-1 truncate text-sm">2 modelos · Escolha modelo e voltagem</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
        <Row><span className="flex items-center gap-2 text-sm"><Wallet className="h-5 w-5" /> Bônus de cashback de <b className="text-gold">3%</b></span></Row>
        <Row>
          <div className="text-sm">
            <p className="flex items-center gap-2 font-semibold text-gold"><ShieldCheck className="h-5 w-5" /> Proteção do cliente</p>
            <p className="mt-2 flex gap-1 pl-7"><Check className="h-4 w-4 shrink-0 text-gold" /> Elegível para troca em até 20 dias</p>
            <p className="mt-1 flex gap-1 pl-7"><Check className="h-4 w-4 shrink-0 text-gold" /> Pagamento seguro</p>
          </div>
        </Row>
      </div>

      <ProductReviews />

      <section id="2" className="scroll-mt-28 space-y-4 border-t-8 border-muted px-3 py-4 text-sm leading-relaxed">
        <h2 className="text-lg font-bold">Descrição</h2>
        <p>VENTILADOR COLUNA POLISHOP 8 PÁS 40cm 180W</p>
        <p>Lançamento</p>
        <p>O ventilador coluna que adapta o clima ao seu estilo de vida</p>
        <p>O poder de transformar qualquer ambiente com eficiência e conforto está nas suas mãos! Equipado com 8 pás de alta performance, o Ventilador Coluna POLISHOP oferece três velocidades ajustáveis (Silencioso, Brisa e Turbo) para você escolher o clima ideal para os ambientes do lar.</p>
        <p>Seus 180W de potência garantem alto desempenho, seja para uma noite tranquila, uma brisa refrescante ou uma poderosa corrente de ar durante as estações mais quentes do ano. A tecnologia de baixo ruído mantém a sua casa calma e relaxante, sem sons indesejados, para uma rotina saudável.</p>
        <p>Você tem total controle sobre a temperatura dos cômodos ao ajustar a inclinação do ventilador para direcionar o fluxo de ar onde deseja. Além desse recurso funcional, a oscilação horizontal faz a distribuição uniforme do vento nos ambientes, enquanto o ajuste de altura de até 1,5 metro atende a diferentes necessidades com flexibilidade.</p>
        <p>A alça de transporte e o botão de ajuste intuitivo tornam a rotina mais prática, permitindo mover e ajustar a velocidade do ventilador de forma fácil. O Ventilador Coluna POLISHOP é a melhor escolha para quem busca um equipamento potente, silencioso e flexível, que se adapta às necessidades do clima em qualquer momento do dia.</p>

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-bold">Características principais</h3>
          <ul className="space-y-3">
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Possui 180W de potência para oferecer muito mais força, vento e performance.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Mais silencioso, sua tecnologia e design proporcionam máxima eficiência com baixo ruído.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Econômico, possui selo PROCEL, que apresenta os melhores níveis de eficiência energética.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Com design aerodinâmico, suas 8 pás oferecem mais vazão de ar em longa distância.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Possui botão seletor de velocidade para selecionar os modos Silencioso, Brisa ou Turbo.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>A alça para transporte permite a movimentação fácil e segura do ventilador pelos ambientes.</span></li>
            <li className="flex gap-2"><span aria-hidden="true">•</span><span>Ajuste a altura do ventilador de coluna em até 1,5 metro.</span></li>
          </ul>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-semibold">Aviso legal</h3>
          <p className="flex gap-2"><span aria-hidden="true">•</span><span>Certificado pelo INMETRO.</span></p>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="border-t-8 border-muted px-3 py-4">
        <h2 id="faq-title" className="mb-2 text-lg font-bold">Perguntas frequentes</h2>
        <div className="divide-y border-b">
          {productFaqs.map(({ question, answer }) => (
            <details key={question} className="group border-t first:border-t-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-medium [&::-webkit-details-marker]:hidden">
                <span>{question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 pr-7 text-sm leading-relaxed text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md">
        {showBar && (
          <div className="flex items-center gap-2 bg-success-soft px-3 py-2 text-sm">
            <Truck className="h-4 w-4 shrink-0 text-brand" />
            <span className="flex-1">O <b>frete grátis</b> está expirando <b className="text-success">{time}</b></span>
            <button aria-label="Fechar" onClick={() => setShowBar(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
          </div>
        )}
        <div className="flex items-center gap-3 bg-background px-3 py-2">
          <span className="flex flex-col items-center text-xs"><Store className="h-5 w-5" />Loja</span>
          <span className="flex flex-col items-center text-xs"><MessageCircle className="h-5 w-5" />Chat</span>
          <button aria-label="Adicionar ao carrinho" onClick={() => setSheet(true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft"><ShoppingCart className="h-5 w-5 text-brand" /></button>
          <button onClick={() => setSheet(true)} className="flex-1 rounded-full bg-brand py-2 text-primary-foreground">
            <span className="block font-bold">Comprar agora · R$ 68,78</span>
            <span className="block text-xs">Apenas para novos clientes</span>
          </button>
        </div>
      </div>
      <BuySheet open={sheet} onClose={() => setSheet(false)} />
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-between px-3 py-3">{children}<ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" /></div>;
}

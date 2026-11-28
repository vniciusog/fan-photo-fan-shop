import { Star } from "lucide-react";

const reviews = [
  { name: "Mariana S.", model: "Coluna · Bivolt", rating: 5, text: "O vento é forte e as três velocidades ajudam a ajustar conforme o calor. Gostei de poder regular a altura para usar no quarto." },
  { name: "Carlos A.", model: "Mesa e Parede · 127v", rating: 5, text: "O modelo de mesa ficou bem no meu escritório. É fácil de mudar de lugar e a inclinação ajuda a direcionar o vento." },
  { name: "Fernanda R.", model: "Coluna · 220v", rating: 4, text: "Ventila bem a sala e a oscilação distribui o ar. Na velocidade máxima dá para ouvir mais o vento; prefiro a primeira para descansar." },
  { name: "João P.", model: "Coluna · Bivolt", rating: 5, text: "Ajustar a altura foi prático. Uso a velocidade intermediária durante o dia e a mais baixa à noite." },
  { name: "Ana L.", model: "Mesa e Parede · 220v", rating: 4, text: "Gostei do tamanho e da força do vento. Precisei escolher um lugar adequado para posicionar, mas depois ficou ótimo na cozinha." },
  { name: "Rafael M.", model: "Coluna · 127v", rating: 5, text: "A alça facilita levar de um cômodo para outro. O ajuste de direção é útil e o ventilador atende bem ao que eu precisava." },
];

export function ProductReviews() {
  return (
    <section id="1" aria-labelledby="reviews-title" className="scroll-mt-28 border-t-8 border-muted px-3 py-4">
      <h2 id="reviews-title" className="text-lg font-bold">Avaliações</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Avaliações ilustrativas — nomes, notas e comentários fictícios; não são depoimentos de compradores reais.</p>
      <div className="mt-4 divide-y">
        {reviews.map((review) => (
          <article key={review.name} className="py-4 first:pt-0">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">{review.name.charAt(0)}</span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">{review.name}</h3>
                <p className="text-xs text-muted-foreground">Exemplo ilustrativo</p>
              </div>
              <span aria-label={`${review.rating} de 5 estrelas`} className="flex shrink-0 gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => <Star key={star} aria-hidden="true" className={`h-3.5 w-3.5 ${star <= review.rating ? "fill-star text-star" : "text-border"}`} />)}
              </span>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Modelo: {review.model}</p>
            <p className="mt-2 text-sm leading-relaxed">{review.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
import { describe, expect, it } from "vitest";

import { productFaqs } from "@/data/product";

describe("Perguntas frequentes do produto", () => {
  it("informa a entrega em 2 a 3 dias úteis", () => {
    expect(productFaqs[0]?.answer).toBe("O prazo de entrega é de 2 a 3 dias úteis.");
  });

  it("confirma que o produto acompanha nota fiscal", () => {
    expect(productFaqs[1]?.answer).toBe("Sim, o ventilador acompanha nota fiscal.");
  });

  it("informa o prazo de troca de 20 dias", () => {
    expect(productFaqs[2]?.answer).toBe("Sim. O prazo para solicitar a troca é de 20 dias.");
  });
});

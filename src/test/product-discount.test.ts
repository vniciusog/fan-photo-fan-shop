import { describe, expect, it } from "vitest";

import { models } from "@/data/models";
import { Route } from "@/routes/index";

describe("Porcentagem de desconto", () => {
  it("mostra 80% de desconto nos dois ventiladores", () => {
    expect(models.map((m) => m.off)).toEqual([80, 80]);
  });

  it("anuncia 80% de desconto nos textos de compartilhamento da página", () => {
    const head = Route.options.head as unknown as () => { meta: { content?: string }[] };
    const texts = head().meta.map((m) => m.content ?? "").join(" ");

    expect(texts).toContain("80% de desconto");
    expect(texts).not.toContain("77%");
  });
});

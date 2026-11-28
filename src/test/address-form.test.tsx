import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AddressSheet, type Address } from "@/components/AddressSheet";

const filled: Address = {
  nome: "Maria Silva",
  cpf: "529.982.247-25",
  email: "maria@exemplo.com",
  telefone: "(11) 99999-9999",
  cep: "01310-100",
  rua: "Avenida Paulista",
  numero: "1000",
  complemento: "",
  referencia: "",
  bairro: "",
  cidade: "São Paulo",
  uf: "SP",
};

function openSheet(initial: Address) {
  const onSave = vi.fn();
  render(<AddressSheet initial={initial} onClose={() => {}} onSave={onSave} />);
  return { onSave, save: () => fireEvent.click(screen.getByRole("button", { name: "Salvar endereço" })) };
}

describe("Endereço de entrega", () => {
  it("exige e-mail válido para gerar o Pix", () => {
    const { onSave, save } = openSheet({ ...filled, bairro: "Bela Vista", email: "inválido" });
    save();
    expect(onSave).not.toHaveBeenCalled();
  });
  it("exige telefone com DDD para gerar o Pix", () => {
    const { onSave, save } = openSheet({ ...filled, bairro: "Bela Vista", telefone: "123" });
    save();
    expect(onSave).not.toHaveBeenCalled();
  });
  it("pede o bairro antes de salvar", () => {
    const { onSave, save } = openSheet(filled);

    save();

    expect(screen.getByText("Informe o bairro")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("salva quando o bairro está preenchido", () => {
    const { onSave, save } = openSheet({ ...filled, bairro: "Bela Vista" });

    save();

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ bairro: "Bela Vista" }));
  });
});

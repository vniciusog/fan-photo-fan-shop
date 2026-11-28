import { useState } from "react";
import { X, Loader2 } from "lucide-react";

export type Address = { nome: string; cpf: string; email: string; telefone: string; cep: string; rua: string; numero: string; complemento: string; referencia: string; bairro: string; cidade: string; uf: string };

const digits = (v: string) => v.replace(/\D/g, "");
const maskCep = (v: string) => digits(v).slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
const maskCpf = (v: string) => digits(v).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const maskPhone = (v: string) => digits(v).slice(0, 11).replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d)(\d{4})$/, "$1-$2");

export function validCpf(v: string) {
  const c = digits(v);
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (const n of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += Number(c[i]) * (n + 1 - i);
    if (((sum * 10) % 11) % 10 !== Number(c[n])) return false;
  }
  return true;
}

const empty: Address = { nome: "", cpf: "", email: "", telefone: "", cep: "", rua: "", numero: "", complemento: "", referencia: "", bairro: "", cidade: "", uf: "" };

export function AddressSheet({ initial, onClose, onSave }: { initial: Address | null; onClose: () => void; onSave: (a: Address) => void }) {
  const [a, setA] = useState<Address>(initial ?? empty);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof Address, v: string) => setA((p) => ({ ...p, [k]: v }));

  async function lookup(cep: string) {
    if (digits(cep).length !== 8) return;
    setLoading(true); setErr("");
    try {
      const r = await fetch(`https://viacep.com.br/ws/${digits(cep)}/json/`);
      const d = await r.json();
      if (d.erro) setErr("CEP não encontrado");
      else setA((p) => ({ ...p, rua: d.logradouro || p.rua, bairro: d.bairro || "", cidade: d.localidade || "", uf: d.uf || "" }));
    } catch { setErr("Não foi possível buscar o CEP"); }
    setLoading(false);
  }

  function save() {
    if (a.nome.trim().split(/\s+/).length < 2) return setErr("Informe o nome completo");
    if (!validCpf(a.cpf)) return setErr("CPF inválido");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) return setErr("Informe um e-mail válido");
    if (![10, 11].includes(digits(a.telefone).length)) return setErr("Informe um telefone com DDD");
    if (digits(a.cep).length !== 8 || !a.cidade) return setErr("Informe um CEP válido");
    if (!a.rua.trim()) return setErr("Informe a rua");
    if (!a.numero.trim()) return setErr("Informe o número da casa");
    if (!a.bairro.trim()) return setErr("Informe o bairro");
    onSave({ ...a, nome: a.nome.trim(), email: a.email.trim() });
  }

  const field = (k: keyof Address, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <input value={a[k]} onChange={(e) => set(k, e.target.value)} maxLength={120} className="rounded-xl border bg-muted px-3 py-2.5 font-normal outline-none focus:border-brand" {...extra} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col bg-background">
      <header className="flex items-center border-b px-3 py-3">
        <button aria-label="Fechar" onClick={onClose}><X className="h-6 w-6" /></button>
        <h2 className="flex-1 text-center text-lg font-bold">Endereço de entrega</h2>
        <span className="w-6" />
      </header>
      <div className="grid flex-1 gap-3 overflow-y-auto p-4">
        {field("nome", "Nome completo", { autoComplete: "name" })}
        {field("cpf", "CPF", { inputMode: "numeric", placeholder: "000.000.000-00", onChange: (e) => set("cpf", maskCpf(e.target.value)) })}
        {field("email", "E-mail", { type: "email", autoComplete: "email", placeholder: "seuemail@exemplo.com" })}
        {field("telefone", "Telefone com DDD", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "(11) 99999-9999", onChange: (e) => set("telefone", maskPhone(e.target.value)) })}
        <label className="grid gap-1 text-sm font-semibold">
          CEP
          <div className="relative">
            <input value={a.cep} inputMode="numeric" placeholder="00000-000" onChange={(e) => { const v = maskCep(e.target.value); set("cep", v); lookup(v); }} className="w-full rounded-xl border bg-muted px-3 py-2.5 font-normal outline-none focus:border-brand" />
            {loading && <Loader2 className="absolute right-3 top-3 h-5 w-5 animate-spin text-muted-foreground" />}
          </div>
        </label>
        {a.cidade && <p className="text-sm text-muted-foreground">{a.bairro && `${a.bairro} · `}{a.cidade}/{a.uf}</p>}
        {field("rua", "Rua")}
        {field("numero", "Número da casa", { inputMode: "numeric" })}
        {field("bairro", "Bairro")}
        {field("complemento", "Complemento (opcional)", { placeholder: "Apto, bloco..." })}
        {field("referencia", "Ponto de referência (opcional)")}
        {err && <p className="text-sm font-semibold text-brand">{err}</p>}
      </div>
      <div className="border-t p-4">
        <button onClick={save} className="w-full rounded-full bg-brand py-3 font-bold text-primary-foreground">Salvar endereço</button>
      </div>
    </div>
  );
}

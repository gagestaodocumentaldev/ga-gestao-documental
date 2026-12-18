// Valores aceitos pelos checks das tabelas fin_* (lib/db/schema/financeiro.ts).

export const TIPOS_LANCAMENTO = [
  { valor: "receita", label: "Receita" },
  { valor: "despesa", label: "Despesa" },
] as const;

export type TipoLancamento = (typeof TIPOS_LANCAMENTO)[number]["valor"];

export const FORMAS_PAGAMENTO = [
  { valor: "pix", label: "PIX" },
  { valor: "boleto", label: "Boleto" },
  { valor: "transferencia", label: "Transferência" },
  { valor: "dinheiro", label: "Dinheiro" },
  { valor: "cartao", label: "Cartão" },
] as const;

export type FormaPagamento = (typeof FORMAS_PAGAMENTO)[number]["valor"];

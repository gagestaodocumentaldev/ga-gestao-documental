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

export const REPETICOES = [
  { valor: "avista", label: "À vista" },
  { valor: "parcelado", label: "Parcelado (divide o valor)" },
  { valor: "mensal", label: "Mensal (repete o valor)" },
] as const;

export type Repeticao = (typeof REPETICOES)[number]["valor"];

export const MAXIMO_REPETICOES = 120;

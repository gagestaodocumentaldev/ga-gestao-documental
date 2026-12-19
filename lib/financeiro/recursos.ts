import { Supabase } from "@/lib/consultas/supabase";
import { RecursoCrud } from "@/lib/rotas-crud";

export const CATEGORIAS_FINANCEIRAS: RecursoCrud = {
  tabela: "fin_categorias",
  chaveLista: "categorias",
  campos: ["descricao", "tipo", "ativo"],
  ordem: "descricao",
  caminho: "/financeiro/categorias",
  mensagens: {
    unique: "Já existe uma categoria com essa descrição e tipo",
    foreignKey: "Categoria tem lançamentos e não pode ser excluída. Desative-a.",
  },
};

export const CONTAS_FINANCEIRAS: RecursoCrud = {
  tabela: "fin_contas",
  chaveLista: "contas",
  campos: ["nome", "saldo_inicial", "data_saldo_inicial", "ativo"],
  ordem: "nome",
  caminho: "/financeiro/contas",
  mensagens: {
    unique: "Já existe uma conta com esse nome",
    foreignKey: "Conta tem lançamentos e não pode ser excluída. Desative-a.",
  },
};

export const LANCAMENTOS = {
  tabela: "fin_lancamentos",
  select: "*, fin_categorias(id, descricao), fin_contas(id, nome), clients(id, nome)",
  /** Colunas editáveis no form; pagamento só pela baixa, parcelas só na criação. */
  campos: [
    "tipo",
    "descricao",
    "categoria_id",
    "conta_id",
    "valor",
    "data_vencimento",
    "client_id",
    "fornecedor",
    "observacao",
  ],
  caminho: "/financeiro/lancamentos",
} as const;

/** Cliente só em receita, fornecedor só em despesa: o form esconde o outro campo. */
export function contraparteDoTipo(lancamento: Record<string, unknown>): Record<string, unknown> {
  return lancamento.tipo === "receita"
    ? { ...lancamento, fornecedor: null }
    : { ...lancamento, client_id: null };
}

/** Lançamentos com os filtros opcionais da URL: tipo, de, ate (vencimento), client_id, categoria_id. */
export function consultarLancamentos(supabase: Supabase, filtro: URLSearchParams) {
  let consulta = supabase.from(LANCAMENTOS.tabela).select(LANCAMENTOS.select);
  for (const coluna of ["tipo", "client_id", "categoria_id"]) {
    const valor = filtro.get(coluna);
    if (valor) consulta = consulta.eq(coluna, valor);
  }
  const de = filtro.get("de");
  const ate = filtro.get("ate");
  if (de) consulta = consulta.gte("data_vencimento", de);
  if (ate) consulta = consulta.lte("data_vencimento", ate);
  return consulta.order("data_vencimento").order("parcela");
}

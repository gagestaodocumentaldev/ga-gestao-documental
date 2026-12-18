import { requisitar, servicoCrud } from "@/services/api";
import { FormaPagamento } from "@/types/entidades-banco/financeiro/dominio";
import { Client } from "@/types/entidades-banco/client";
import { CategoriaFinanceira } from "@/types/entidades-banco/financeiro/categoriaFinanceira";
import { ContaFinanceira } from "@/types/entidades-banco/financeiro/contaFinanceira";
import { Lancamento } from "@/types/entidades-banco/financeiro/lancamento";

const URL = "/api/financeiro/lancamentos";

export interface FiltroLancamentos {
  tipo?: string | null;
  de?: string | null;
  ate?: string | null;
  client_id?: string | null;
}

export interface Pagamento {
  data_pagamento: string;
  conta_id: string;
  forma_pagamento: FormaPagamento | null;
}

export interface DadosLancamentos {
  lancamentos: Lancamento[];
  categorias: CategoriaFinanceira[];
  contas: ContaFinanceira[];
  clientes: Pick<Client, "id" | "nome">[];
}

/** Tela de lançamentos numa chamada: lista filtrada + listas dos filtros e do formulário. */
export function pesquisarDadosLancamentos(filtro: FiltroLancamentos = {}) {
  const preenchidos = Object.entries(filtro).filter((par): par is [string, string] => !!par[1]);
  return requisitar<DadosLancamentos>(
    `${URL}/dados?${new URLSearchParams(preenchidos)}`,
    "Erro ao buscar lançamentos",
  );
}

export const { criar: criarLancamento, atualizar: atualizarLancamento } = servicoCrud<Lancamento>(
  URL,
  "lancamentos",
  "lançamento",
);

/** `levarSeguintes`: exclui também as parcelas seguintes da série que estão em aberto. */
export async function deletarLancamento(id: string, levarSeguintes = false) {
  const escopo = levarSeguintes ? "?escopo=seguintes" : "";
  await requisitar(`${URL}/${id}${escopo}`, "Erro ao excluir lançamento", { method: "DELETE" });
}

export const baixarLancamento = (id: string, pagamento: Pagamento) =>
  requisitar<Lancamento>(`${URL}/${id}/baixa`, "Erro ao baixar lançamento", {
    method: "POST",
    corpo: pagamento,
  });

export const estornarLancamento = (id: string) =>
  requisitar<Lancamento>(`${URL}/${id}/baixa`, "Erro ao estornar lançamento", { method: "DELETE" });

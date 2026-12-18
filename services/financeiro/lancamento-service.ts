import { requisitar, servicoCrud } from "@/services/api";
import { FormaPagamento } from "@/types/entidades-banco/financeiro/dominio";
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

export async function pesquisarLancamentos(filtro: FiltroLancamentos = {}) {
  const preenchidos = Object.entries(filtro).filter((par): par is [string, string] => !!par[1]);
  const { lancamentos } = await requisitar<{ lancamentos: Lancamento[] }>(
    `${URL}?${new URLSearchParams(preenchidos)}`,
    "Erro ao buscar lançamentos",
  );
  return lancamentos ?? [];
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

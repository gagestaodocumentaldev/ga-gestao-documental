import { Lancamento } from "./lancamento";

/** Só o que o cálculo do painel lê de cada lançamento. */
export type LancamentoDoPainel = Pick<
  Lancamento,
  "tipo" | "valor" | "data_vencimento" | "data_pagamento" | "client_id"
> & { clients: { nome: string } | null };

/** Números dos cards do painel. */
export interface ResumoFinanceiro {
  saldo_atual: number;
  a_receber_mes: number;
  a_pagar_mes: number;
  vencido_a_receber: number;
}

/** Cliente com receita vencida e em aberto. */
export interface Inadimplente {
  client_id: string;
  nome: string;
  quantidade: number;
  total: number;
  vencimento_mais_antigo: string;
}

export interface PainelFinanceiro {
  resumo: ResumoFinanceiro;
  serie: PontoFluxo[];
  inadimplentes: Inadimplente[];
}

/** Mês do gráfico do painel, já com os meses sem movimento preenchidos. */
export interface PontoFluxo {
  mes: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

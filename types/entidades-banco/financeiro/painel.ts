/** Linha da view fin_fluxo_mensal. */
export interface FluxoMensal {
  mes: string;
  receitas_previstas: number;
  receitas_realizadas: number;
  despesas_previstas: number;
  despesas_realizadas: number;
  saldo_acumulado: number;
}

/** Linha única da view fin_resumo. */
export interface ResumoFinanceiro {
  saldo_inicial: number;
  saldo_atual: number;
  a_receber_mes: number;
  a_pagar_mes: number;
  vencido_a_receber: number;
}

/** Linha da view fin_inadimplentes. */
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

import {
  Inadimplente,
  LancamentoDoPainel,
  PontoFluxo,
  ResumoFinanceiro,
} from "@/types/entidades-banco/financeiro/painel";
import { somarMeses } from "@/utils/dateUtil";

// Soma em centavos inteiros: somar reais em ponto flutuante acumula erro (0,1 + 0,2).
const centavos = (valor: number) => Math.round(Number(valor) * 100);
const reais = (emCentavos: number) => emCentavos / 100;

const somar = (lancamentos: LancamentoDoPainel[]) =>
  lancamentos.reduce((total, l) => total + centavos(l.valor), 0);

const somarComSinal = (lancamentos: LancamentoDoPainel[]) =>
  lancamentos.reduce((total, l) => total + (l.tipo === "receita" ? 1 : -1) * centavos(l.valor), 0);

/** `YYYY-MM-DD` → `YYYY-MM`, que ordena como texto. */
const mesDe = (dataISO: string) => dataISO.slice(0, 7);

const emAberto = (l: LancamentoDoPainel) => !l.data_pagamento;
const receitaVencida = (hoje: string) => (l: LancamentoDoPainel) =>
  l.tipo === "receita" && emAberto(l) && l.data_vencimento < hoje;

/** Números dos cards. "No mês" é o mês de `hoje`, pelo vencimento. */
export function resumoFinanceiro(
  lancamentos: LancamentoDoPainel[],
  saldoInicial: number,
  hoje: string,
): ResumoFinanceiro {
  const emAbertoNoMes = lancamentos.filter((l) => emAberto(l) && mesDe(l.data_vencimento) === mesDe(hoje));
  return {
    saldo_atual: reais(centavos(saldoInicial) + somarComSinal(lancamentos.filter((l) => !emAberto(l)))),
    a_receber_mes: reais(somar(emAbertoNoMes.filter((l) => l.tipo === "receita"))),
    a_pagar_mes: reais(somar(emAbertoNoMes.filter((l) => l.tipo === "despesa"))),
    vencido_a_receber: reais(somar(lancamentos.filter(receitaVencida(hoje)))),
  };
}

/**
 * `meses` meses a partir de `inicio` (YYYY-MM-01) para o gráfico. Entradas e saídas
 * contam pelo vencimento (pago ou não). O saldo é o projetado ao fim do mês: saldos
 * iniciais + o que foi pago até ele + o que vence até ele e segue em aberto.
 */
export function serieMensal(
  lancamentos: LancamentoDoPainel[],
  saldoInicial: number,
  inicio: string,
  meses: number,
): PontoFluxo[] {
  return Array.from({ length: meses }, (_, i) => {
    const mes = mesDe(somarMeses(inicio, i));
    const previstos = lancamentos.filter((l) => mesDe(l.data_vencimento) === mes);
    const efetivadosAteOMes = lancamentos.filter((l) => mesDe(l.data_pagamento ?? l.data_vencimento) <= mes);
    return {
      mes: `${mes}-01`,
      entradas: reais(somar(previstos.filter((l) => l.tipo === "receita"))),
      saidas: reais(somar(previstos.filter((l) => l.tipo === "despesa"))),
      saldo: reais(centavos(saldoInicial) + somarComSinal(efetivadosAteOMes)),
    };
  });
}

/** Receitas vencidas e em aberto por cliente, da maior dívida para a menor. */
export function inadimplentes(lancamentos: LancamentoDoPainel[], hoje: string, maximo: number): Inadimplente[] {
  const porCliente = new Map<string, LancamentoDoPainel[]>();
  for (const l of lancamentos.filter(receitaVencida(hoje))) {
    if (l.client_id) porCliente.set(l.client_id, [...(porCliente.get(l.client_id) ?? []), l]);
  }

  return [...porCliente]
    .map(([clientId, doCliente]) => ({
      client_id: clientId,
      nome: doCliente[0].clients?.nome ?? "",
      quantidade: doCliente.length,
      total: reais(somar(doCliente)),
      vencimento_mais_antigo: doCliente.map((l) => l.data_vencimento).sort()[0],
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, maximo);
}

import { FluxoMensal, PontoFluxo } from "@/types/entidades-banco/financeiro/painel";
import { somarMeses } from "@/utils/dateUtil";

/**
 * Série de `meses` meses a partir de `inicio` (YYYY-MM-01) para o gráfico. A view só tem
 * os meses com movimento: nos outros, entradas e saídas são zero e o saldo repete o do
 * último mês conhecido (ou o saldo inicial das contas, antes do primeiro movimento).
 */
export function serieMensal(
  fluxo: FluxoMensal[],
  saldoInicial: number,
  inicio: string,
  meses: number,
): PontoFluxo[] {
  const ordenado = [...fluxo].sort((a, b) => a.mes.localeCompare(b.mes));
  const porMes = new Map(ordenado.map((linha) => [linha.mes, linha]));
  let saldo = Number(ordenado.findLast((linha) => linha.mes < inicio)?.saldo_acumulado ?? saldoInicial);

  return Array.from({ length: meses }, (_, i) => {
    const mes = somarMeses(inicio, i);
    const linha = porMes.get(mes);
    if (linha) saldo = Number(linha.saldo_acumulado);
    return {
      mes,
      entradas: Number(linha?.receitas_previstas ?? 0),
      saidas: Number(linha?.despesas_previstas ?? 0),
      saldo,
    };
  });
}

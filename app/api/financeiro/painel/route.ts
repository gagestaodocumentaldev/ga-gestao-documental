import { NextResponse } from "next/server";
import { todasAsLinhas } from "@/lib/consultas/todas-as-linhas";
import { respostaErroBanco } from "@/lib/erro-banco";
import { bancoFinanceiro, CONTAS_FINANCEIRAS, LANCAMENTOS } from "@/lib/financeiro/recursos";
import { LancamentoDoPainel, PainelFinanceiro } from "@/types/entidades-banco/financeiro/painel";
import { hojeISO, somarMeses } from "@/utils/dateUtil";
import { inadimplentes, resumoFinanceiro, serieMensal } from "@/utils/painel-financeiro";

const MESES_ANTERIORES = 3;
const MESES_NO_GRAFICO = 12;
const MAXIMO_INADIMPLENTES = 5;

/** Números do painel, somados aqui a partir dos lançamentos e dos saldos iniciais das contas. */
export async function GET() {
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;

  const [contas, lancamentos] = await Promise.all([
    supabase.from(CONTAS_FINANCEIRAS.tabela).select("saldo_inicial"),
    todasAsLinhas((de, ate) =>
      supabase
        .from(LANCAMENTOS.tabela)
        .select("tipo, valor, data_vencimento, data_pagamento, client_id, clients(nome)")
        .order("id")
        .range(de, ate)
        .returns<LancamentoDoPainel[]>(),
    ),
  ]);
  if (contas.error) return respostaErroBanco(contas.error);
  if (lancamentos.error) return respostaErroBanco(lancamentos.error);

  const hoje = hojeISO();
  const saldoInicial = contas.data.reduce((total, conta) => total + Number(conta.saldo_inicial), 0);
  const painel: PainelFinanceiro = {
    resumo: resumoFinanceiro(lancamentos.data, saldoInicial, hoje),
    serie: serieMensal(
      lancamentos.data,
      saldoInicial,
      somarMeses(`${hoje.slice(0, 7)}-01`, -MESES_ANTERIORES),
      MESES_NO_GRAFICO,
    ),
    inadimplentes: inadimplentes(lancamentos.data, hoje, MAXIMO_INADIMPLENTES),
  };
  return NextResponse.json(painel);
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { respostaErroBanco } from "@/lib/erro-banco";
import { FluxoMensal, PainelFinanceiro } from "@/types/entidades-banco/financeiro/painel";
import { hojeISO, somarMeses } from "@/utils/dateUtil";
import { serieMensal } from "@/utils/fluxo-mensal";

const MESES_ANTERIORES = 3;
const MESES_NO_GRAFICO = 12;
const MAXIMO_INADIMPLENTES = 5;

/** Números do painel, todos somados nas views do banco (fin_resumo, fin_fluxo_mensal...). */
export async function GET() {
  const supabase = await createClient();
  const [resumo, fluxo, inadimplentes] = await Promise.all([
    supabase.from("fin_resumo").select("*").single(),
    supabase.from("fin_fluxo_mensal").select("*"),
    supabase
      .from("fin_inadimplentes")
      .select("*")
      .order("total", { ascending: false })
      .limit(MAXIMO_INADIMPLENTES),
  ]);
  const erro = resumo.error ?? fluxo.error ?? inadimplentes.error;
  if (erro) return respostaErroBanco(erro);

  const inicio = somarMeses(`${hojeISO().slice(0, 7)}-01`, -MESES_ANTERIORES);
  const painel: PainelFinanceiro = {
    resumo: resumo.data,
    serie: serieMensal(fluxo.data as FluxoMensal[], resumo.data.saldo_inicial, inicio, MESES_NO_GRAFICO),
    inadimplentes: inadimplentes.data ?? [],
  };
  return NextResponse.json(painel);
}

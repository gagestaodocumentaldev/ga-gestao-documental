import { NextRequest } from "next/server";
import { respostaDadosTela } from "@/lib/dados-tela";
import {
  bancoFinanceiro,
  CATEGORIAS_FINANCEIRAS,
  CONTAS_FINANCEIRAS,
  consultarLancamentos,
} from "@/lib/financeiro/recursos";

/**
 * Abertura da tela de lançamentos: a lista (com os mesmos filtros da rota principal) e
 * as listas dos filtros e do formulário. Do cliente, só id e nome para o dropdown.
 */
export async function GET(request: NextRequest) {
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;
  return respostaDadosTela({
    lancamentos: consultarLancamentos(supabase, request.nextUrl.searchParams),
    categorias: supabase.from(CATEGORIAS_FINANCEIRAS.tabela).select("*").order(CATEGORIAS_FINANCEIRAS.ordem),
    contas: supabase.from(CONTAS_FINANCEIRAS.tabela).select("*").order(CONTAS_FINANCEIRAS.ordem),
    clientes: supabase.from("clients").select("id, nome").order("nome"),
  });
}

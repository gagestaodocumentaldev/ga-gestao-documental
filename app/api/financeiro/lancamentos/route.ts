import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { respostaErro, respostaErroBanco } from "@/lib/erro-banco";
import { escolherCampos } from "@/lib/rotas-crud";
import { bancoFinanceiro, consultarLancamentos, contraparteDoTipo, LANCAMENTOS } from "@/lib/financeiro/recursos";
import { Repeticao } from "@/types/entidades-banco/financeiro/dominio";
import { gerarParcelas, quantidadeValida } from "@/utils/parcelas";

/** Filtros opcionais: ver consultarLancamentos. */
export async function GET(request: NextRequest) {
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;
  const { data, error } = await consultarLancamentos(supabase, request.nextUrl.searchParams);
  if (error) return respostaErroBanco(error);
  return NextResponse.json({ lancamentos: data });
}

/** Cria um lançamento, ou a série inteira (mesmo grupo_id) quando há repetição. */
export async function POST(request: NextRequest) {
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;
  const corpo = await request.json();
  const repeticao: Repeticao = corpo.repeticao ?? "avista";
  const quantidade = Number(corpo.quantidade);
  if (!quantidadeValida(repeticao, quantidade)) {
    return respostaErro("Quantidade de parcelas inválida", 400);
  }

  const base = contraparteDoTipo(escolherCampos(corpo, LANCAMENTOS.campos));
  const grupoId = repeticao === "avista" ? null : crypto.randomUUID();
  const linhas = gerarParcelas(Number(corpo.valor), corpo.data_vencimento, repeticao, quantidade).map(
    ({ sufixo, ...parcela }) => ({
      ...base,
      ...parcela,
      descricao: `${base.descricao}${sufixo}`,
      grupo_id: grupoId,
    }),
  );

  const { data, error } = await supabase.from(LANCAMENTOS.tabela).insert(linhas).select(LANCAMENTOS.select);
  if (error) return respostaErroBanco(error);

  revalidatePath(LANCAMENTOS.caminho);
  return NextResponse.json({ lancamentos: data }, { status: 201 });
}

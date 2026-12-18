import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { respostaErro, respostaErroBanco } from "@/lib/erro-banco";
import { escolherCampos } from "@/lib/rotas-crud";
import { consultarLancamentos, contraparteDoTipo, LANCAMENTOS } from "@/lib/financeiro/recursos";
import { Repeticao } from "@/types/entidades-banco/financeiro/dominio";
import { gerarParcelas, quantidadeValida } from "@/utils/parcelas";

/** Filtros opcionais: ver consultarLancamentos. */
export async function GET(request: NextRequest) {
  const { data, error } = await consultarLancamentos(await createClient(), request.nextUrl.searchParams);
  if (error) return respostaErroBanco(error);
  return NextResponse.json({ lancamentos: data });
}

/** Cria um lançamento, ou a série inteira (mesmo grupo_id) quando há repetição. */
export async function POST(request: NextRequest) {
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

  const supabase = await createClient();
  const { data, error } = await supabase.from(LANCAMENTOS.tabela).insert(linhas).select(LANCAMENTOS.select);
  if (error) return respostaErroBanco(error);

  revalidatePath(LANCAMENTOS.caminho);
  return NextResponse.json({ lancamentos: data }, { status: 201 });
}

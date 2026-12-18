import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { respostaErro, respostaErroBanco } from "@/lib/erro-banco";
import { escolherCampos } from "@/lib/rotas-crud";
import { contraparteDoTipo, LANCAMENTOS } from "@/lib/financeiro/recursos";
import { Repeticao } from "@/types/entidades-banco/financeiro/dominio";
import { gerarParcelas, quantidadeValida } from "@/utils/parcelas";

/** Filtros opcionais: tipo, de, ate (vencimento), client_id, categoria_id. */
export async function GET(request: NextRequest) {
  const filtro = request.nextUrl.searchParams;
  const supabase = await createClient();

  let consulta = supabase.from(LANCAMENTOS.tabela).select(LANCAMENTOS.select);
  for (const coluna of ["tipo", "client_id", "categoria_id"]) {
    const valor = filtro.get(coluna);
    if (valor) consulta = consulta.eq(coluna, valor);
  }
  const de = filtro.get("de");
  const ate = filtro.get("ate");
  if (de) consulta = consulta.gte("data_vencimento", de);
  if (ate) consulta = consulta.lte("data_vencimento", ate);

  const { data, error } = await consulta.order("data_vencimento").order("parcela");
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

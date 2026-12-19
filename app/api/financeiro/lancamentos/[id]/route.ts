import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { respostaErroBanco } from "@/lib/erro-banco";
import { escolherCampos } from "@/lib/rotas-crud";
import { bancoFinanceiro, comDataAtualizacao, contraparteDoTipo, LANCAMENTOS } from "@/lib/financeiro/recursos";

interface ContextoId {
  params: Promise<{ id: string }>;
}

/** Edita só esta linha, mesmo que faça parte de uma série. */
export async function PUT(request: NextRequest, { params }: ContextoId) {
  const { id } = await params;
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;
  const { data, error } = await supabase
    .from(LANCAMENTOS.tabela)
    .update(comDataAtualizacao(contraparteDoTipo(escolherCampos(await request.json(), LANCAMENTOS.campos))))
    .eq("id", id)
    .select(LANCAMENTOS.select)
    .single();
  if (error) return respostaErroBanco(error);

  revalidatePath(LANCAMENTOS.caminho);
  return NextResponse.json(data);
}

/**
 * Exclui esta linha. Com `?escopo=seguintes`, leva junto as parcelas seguintes da série
 * que ainda estão em aberto: as pagas ficam, para não sumir dinheiro do caixa.
 */
export async function DELETE(request: NextRequest, { params }: ContextoId) {
  const { id } = await params;
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;

  const { data: lancamento, error: erroBusca } = await supabase
    .from(LANCAMENTOS.tabela)
    .select("grupo_id, parcela")
    .eq("id", id)
    .single();
  if (erroBusca) return respostaErroBanco(erroBusca);

  const exclusao = supabase.from(LANCAMENTOS.tabela).delete();
  const levarSeguintes =
    request.nextUrl.searchParams.get("escopo") === "seguintes" && lancamento.grupo_id;

  const { error } = levarSeguintes
    ? await exclusao
        .eq("grupo_id", lancamento.grupo_id)
        .or(`id.eq.${id},and(parcela.gt.${lancamento.parcela},data_pagamento.is.null)`)
    : await exclusao.eq("id", id);
  if (error) return respostaErroBanco(error);

  revalidatePath(LANCAMENTOS.caminho);
  return NextResponse.json({ success: true });
}

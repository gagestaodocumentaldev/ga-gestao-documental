import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { respostaErro, respostaErroBanco } from "@/lib/erro-banco";
import { escolherCampos } from "@/lib/rotas-crud";
import { bancoFinanceiro, comDataAtualizacao, LANCAMENTOS } from "@/lib/financeiro/recursos";

interface ContextoId {
  params: Promise<{ id: string }>;
}

async function atualizarPagamento(id: string, pagamento: Record<string, unknown>) {
  const { negado, supabase } = await bancoFinanceiro();
  if (negado) return negado;
  const { data, error } = await supabase
    .from(LANCAMENTOS.tabela)
    .update(comDataAtualizacao(pagamento))
    .eq("id", id)
    .select(LANCAMENTOS.select)
    .single();
  if (error) return respostaErroBanco(error);

  revalidatePath(LANCAMENTOS.caminho);
  return NextResponse.json(data);
}

/** Baixa: registra data, conta e forma do pagamento. */
export async function POST(request: NextRequest, { params }: ContextoId) {
  const pagamento = escolherCampos(await request.json(), ["data_pagamento", "conta_id", "forma_pagamento"]);
  if (!pagamento.data_pagamento) return respostaErro("Informe a data do pagamento", 400);
  return atualizarPagamento((await params).id, pagamento);
}

/** Estorno: o lançamento volta a ficar em aberto. */
export async function DELETE(_request: NextRequest, { params }: ContextoId) {
  return atualizarPagamento((await params).id, { data_pagamento: null, forma_pagamento: null });
}

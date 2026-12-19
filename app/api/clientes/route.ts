import { listarClientes } from "@/lib/consultas/clientes";
import { respostaErroBanco } from "@/lib/erro-banco";
import { MENSAGENS_ERRO_CLIENTE } from "./mensagens-erro";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET() {
  const { data, error } = await listarClientes(await createClient());
  if (error) return respostaErroBanco(error);
  return NextResponse.json({ clientes: data });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    nome: string;
    cpf_cnpj: string;
    telefone?: string;
    observacoes?: string;
    categoria_id?: string;
    tiposDocumentosIds?: string[];
  };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clients")
    .insert({
      nome: body.nome,
      cpf_cnpj: body.cpf_cnpj,
      telefone: body.telefone || null,
      observacoes: body.observacoes || null,
      categoria_id: body.categoria_id || null,
    })
    .select()
    .single();

  if (error) {
    return respostaErroBanco(error, MENSAGENS_ERRO_CLIENTE);
  }

  const { data: fases, error: fasesError } = await supabase
    .from("fases")
    .select("id");

  if (fasesError) {
    await supabase.from("clients").delete().eq("id", data.id);
    return respostaErroBanco(fasesError);
  }

  if (fases && fases.length > 0) {
    const vinculos = fases.map((fase) => ({
      client_id: data.id,
      fase_id: fase.id,
      concluido: false,
    }));

    const { error: vinculosError } = await supabase
      .from("clientes_fases")
      .insert(vinculos);

    if (vinculosError) {
      await supabase.from("clients").delete().eq("id", data.id);
      return respostaErroBanco(vinculosError);
    }
  }

  if (body.tiposDocumentosIds?.length) {
    const junctions = body.tiposDocumentosIds.map((tipoId) => ({
      client_id: data.id,
      tipo_documento_id: tipoId,
    }));

    const { error: junctionError } = await supabase
      .from("clientes_tipos_documentos")
      .insert(junctions);

    if (junctionError) {
      return respostaErroBanco(junctionError);
    }
  }

  revalidatePath("/clientes");

  return NextResponse.json(data, { status: 201 });
}
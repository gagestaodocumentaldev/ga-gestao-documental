import { respostaErroBanco } from "@/lib/erro-banco";
import { MENSAGENS_ERRO_CLIENTE } from "../mensagens-erro";
import { createClient } from "@/lib/supabase/server";
import { getDriveClient } from "@/lib/google-drive";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return respostaErroBanco(error);
  }

  return NextResponse.json(data);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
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
    .update({
      nome: body.nome,
      cpf_cnpj: body.cpf_cnpj,
      telefone: body.telefone || null,
      observacoes: body.observacoes || null,
      categoria_id: body.categoria_id || null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return respostaErroBanco(error, MENSAGENS_ERRO_CLIENTE);
  }

  const { error: deleteError } = await supabase
    .from("clientes_tipos_documentos")
    .delete()
    .eq("client_id", id);

  if (deleteError) {
    return respostaErroBanco(deleteError);
  }

  if (body.tiposDocumentosIds?.length) {
    const junctions = body.tiposDocumentosIds.map((tipoId) => ({
      client_id: id,
      tipo_documento_id: tipoId,
    }));

    const { error: insertError } = await supabase
      .from("clientes_tipos_documentos")
      .insert(junctions);

    if (insertError) {
      return respostaErroBanco(insertError);
    }
  }

  revalidatePath("/clientes");

  return NextResponse.json(data);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: client } = await supabase
    .from("clients")
    .select("drive_folder_id")
    .eq("id", id)
    .single();

  if (client?.drive_folder_id) {
    try {
      const drive = getDriveClient();
      await drive.files.delete({ fileId: client.drive_folder_id });
    } catch {
      // Don't block deletion if Drive fails
    }
  }

  const { error } = await supabase.from("clients").delete().eq("id", id);

  if (error) {
    return respostaErroBanco(error);
  }

  revalidatePath("/clientes");

  return NextResponse.json({ success: true });
}
import { respostaErroBanco } from "@/lib/erro-banco";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { TipoDocumento } from "@/types/entidades-banco/tipoDocumento";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = (await request.json()) as Partial<TipoDocumento>;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tipos_documentos")
    .update({ descricao: body.descricao, familia_id: body.familia_id })
    .eq("id", id)
    .select("*, familias_documentos(id, descricao)")
    .single();

  if (error) {
    return respostaErroBanco(error);
  }

  revalidatePath("/tipodocumento");

  return NextResponse.json(data);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const supabase = await createClient();

  const { error } = await supabase
    .from("tipos_documentos")
    .delete()
    .eq("id", id);

  if (error) {
    return respostaErroBanco(error);
  }

  revalidatePath("/tipodocumento");

  return NextResponse.json({ success: true });
}

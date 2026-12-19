import { consultarTiposDocumentos } from "@/lib/consultas/cadastros";
import { respostaErroBanco } from "@/lib/erro-banco";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { TipoDocumento } from "@/types/entidades-banco/tipoDocumento";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await consultarTiposDocumentos(supabase);

  if (error) {
    return respostaErroBanco(error);
  }

  return NextResponse.json({ tiposDocumentos: data });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<TipoDocumento>;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tipos_documentos")
    .insert({ descricao: body.descricao, familia_id: body.familia_id })
    .select("*, familias_documentos(id, descricao)")
    .single();

  if (error) {
    return respostaErroBanco(error);
  }

  revalidatePath("/tipodocumento");

  return NextResponse.json(data, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { listarTiposDisponiveis } from "@/lib/consultas/clientes";
import { respostaErro, respostaErroBanco } from "@/lib/erro-banco";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const filtro = request.nextUrl.searchParams;
  const clientId = filtro.get("client_id");
  if (!clientId) return respostaErro("client_id obrigatório", 400);

  const { data, error } = await listarTiposDisponiveis(
    await createClient(),
    clientId,
    filtro.get("excluir_documento_id"),
  );
  if (error) return respostaErroBanco(error);
  return NextResponse.json({ tiposDocumentos: data });
}

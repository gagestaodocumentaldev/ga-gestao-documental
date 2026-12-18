import { NextRequest } from "next/server";
import { consultarDocumentosDoCliente } from "@/lib/consultas/cadastros";
import { listarTiposDisponiveis } from "@/lib/consultas/clientes";
import { respostaDadosTela } from "@/lib/dados-tela";
import { createClient } from "@/lib/supabase/server";

/** Dialog de documentos do cliente: documentos, tipos ainda sem documento e observações. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  return respostaDadosTela({
    documentos: consultarDocumentosDoCliente(supabase, id),
    tiposDisponiveis: listarTiposDisponiveis(supabase, id),
    cliente: supabase.from("clients").select("observacoes").eq("id", id).single(),
  });
}

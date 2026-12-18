import { NextRequest } from "next/server";
import { consultarFases, consultarFasesDoCliente } from "@/lib/consultas/cadastros";
import { respostaDadosTela } from "@/lib/dados-tela";
import { respostaErro } from "@/lib/erro-banco";
import { createClient } from "@/lib/supabase/server";

/** Dialog de fases do cliente: todas as fases e os vínculos do cliente numa chamada. */
export async function GET(request: NextRequest) {
  const clientId = request.nextUrl.searchParams.get("client_id");
  if (!clientId) return respostaErro("client_id é obrigatório", 400);

  const supabase = await createClient();
  return respostaDadosTela({
    fases: consultarFases(supabase),
    clientesFases: consultarFasesDoCliente(supabase, clientId),
  });
}

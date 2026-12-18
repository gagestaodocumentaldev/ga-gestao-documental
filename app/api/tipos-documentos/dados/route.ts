import { consultarFamiliasDocumentos, consultarTiposDocumentos } from "@/lib/consultas/cadastros";
import { respostaDadosTela } from "@/lib/dados-tela";
import { createClient } from "@/lib/supabase/server";

/** Tela de tipos de documento: a lista e as famílias do formulário numa chamada. */
export async function GET() {
  const supabase = await createClient();
  return respostaDadosTela({
    tiposDocumentos: consultarTiposDocumentos(supabase),
    familias: consultarFamiliasDocumentos(supabase),
  });
}

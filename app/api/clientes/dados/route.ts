import { consultarCategorias, consultarTiposDocumentos } from "@/lib/consultas/cadastros";
import { listarClientes } from "@/lib/consultas/clientes";
import { respostaDadosTela } from "@/lib/dados-tela";
import { createClient } from "@/lib/supabase/server";

/** Tela de clientes: a lista e os cadastros do formulário numa chamada. */
export async function GET() {
  const supabase = await createClient();
  return respostaDadosTela({
    clientes: listarClientes(supabase),
    categorias: consultarCategorias(supabase),
    tiposDocumentos: consultarTiposDocumentos(supabase),
  });
}

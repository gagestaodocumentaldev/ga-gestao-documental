import { Supabase } from "./supabase";
import { Categoria } from "@/types/entidades-banco/categoria";

type VinculoTipo = { tipo_documento_id: string };

/** Clientes com categoria, tipos exigidos e quantos tipos já têm documento. */
export async function listarClientes(supabase: Supabase) {
  const [clientes, documentos] = await Promise.all([
    supabase
      .from("clients")
      .select("*, categorias(id, descricao), clientes_tipos_documentos(tipo_documento_id)")
      .order("nome"),
    supabase.from("documents").select("client_id, tipo").not("tipo", "is", null),
  ]);
  const error = clientes.error ?? documentos.error;
  if (error) return { data: null, error };

  const tiposPorCliente = new Map<string, Set<string>>();
  for (const doc of documentos.data ?? []) {
    if (!tiposPorCliente.has(doc.client_id)) tiposPorCliente.set(doc.client_id, new Set());
    tiposPorCliente.get(doc.client_id)!.add(doc.tipo as string);
  }

  const data = (clientes.data ?? []).map((c) => {
    const vinculos = (c.clientes_tipos_documentos as VinculoTipo[]) ?? [];
    return {
      id: c.id,
      nome: c.nome,
      cpf_cnpj: c.cpf_cnpj,
      telefone: c.telefone,
      drive_folder_id: c.drive_folder_id,
      observacoes: c.observacoes,
      categoria_id: c.categoria_id,
      categoria: c.categorias as Categoria | undefined,
      created_at: c.created_at,
      updated_at: c.updated_at,
      documentos_count: tiposPorCliente.get(c.id)?.size ?? 0,
      tipos_count: vinculos.length,
      tiposDocumentosIds: vinculos.map((v) => v.tipo_documento_id),
    };
  });
  return { data, error: null };
}

/**
 * Tipos exigidos do cliente que ainda não têm documento. Na edição, o documento em
 * edição não conta como "já usado". Duas consultas em paralelo (antes eram três em fila).
 */
export async function listarTiposDisponiveis(
  supabase: Supabase,
  clientId: string,
  excluirDocumentoId?: string | null,
) {
  let usados = supabase.from("documents").select("tipo").eq("client_id", clientId).not("tipo", "is", null);
  if (excluirDocumentoId) usados = usados.neq("id", excluirDocumentoId);

  const [exigidos, jaUsados] = await Promise.all([
    supabase
      .from("tipos_documentos")
      .select("*, clientes_tipos_documentos!inner()")
      .eq("clientes_tipos_documentos.client_id", clientId)
      .order("descricao"),
    usados,
  ]);
  const error = exigidos.error ?? jaUsados.error;
  if (error) return { data: null, error };

  const tiposUsados = new Set((jaUsados.data ?? []).map((d) => d.tipo as string));
  return { data: (exigidos.data ?? []).filter((t) => !tiposUsados.has(t.id)), error: null };
}

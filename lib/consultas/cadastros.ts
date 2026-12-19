import { Supabase } from "./supabase";

// Consultas das listas de cadastro, usadas pela rota da entidade e pelos agregadores
// (`/dados`) das telas que precisam delas.

export const consultarCategorias = (supabase: Supabase) =>
  supabase.from("categorias").select("id, descricao, created_at").order("descricao");

export const consultarFamiliasDocumentos = (supabase: Supabase) =>
  supabase.from("familias_documentos").select("*").order("descricao");

export const consultarTiposDocumentos = (supabase: Supabase) =>
  supabase.from("tipos_documentos").select("*, familias_documentos(id, descricao)").order("descricao");

export const consultarFases = (supabase: Supabase) =>
  supabase.from("fases").select("*").order("descricao");

export const SELECT_DOCUMENTO = "*, client:clients(*), tipo:tipos_documentos(*)";

/** Todos os documentos do cliente, inclusive os sem validade. */
export const consultarDocumentosDoCliente = (supabase: Supabase, clientId: string) =>
  supabase.from("documents").select(SELECT_DOCUMENTO).eq("client_id", clientId).order("data_validade");

export const consultarFasesDoCliente = (supabase: Supabase, clientId: string) =>
  supabase
    .from("clientes_fases")
    .select("*, fases(*)")
    .eq("client_id", clientId)
    .order("descricao", { referencedTable: "fases" });

import { sql } from "drizzle-orm";
import { boolean, check, date, pgPolicy, pgTable, primaryKey, text, unique, uuid } from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";
import {
  agoraUtc,
  dataHora,
  fk,
  nomesEmIngles,
  nomesPermitir,
  nomesUsuariosAutenticados,
  politicasCrud,
  valorEm,
} from "./comum";
import { PERFIS_ACESSO } from "../../../types/entidades-banco/usuario";
import { valoresDe } from "../../../utils/opcoes";

const ehAdmin = sql`public.is_admin()`;

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey(),
    perfil: text("perfil").notNull(),
    createdAt: dataHora("created_at").notNull().defaultNow(),
    nome: text("nome"),
  },
  (t) => [
    fk("profiles_id_fkey", t.id, authUsers.id, "cascade"),
    check("profiles_perfil_check", valorEm("perfil", valoresDe(PERFIS_ACESSO))),
    pgPolicy("Visualização de perfis", { for: "select", using: sql`(auth.uid() = id) OR ${ehAdmin}` }),
    pgPolicy("Inserção de perfis", { for: "insert", withCheck: ehAdmin }),
    pgPolicy("Atualização de perfis", { for: "update", using: ehAdmin }),
    pgPolicy("Exclusão de perfis", { for: "delete", using: ehAdmin }),
  ],
).enableRLS();

export const categorias = pgTable(
  "categorias",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    descricao: text("descricao").notNull(),
    createdAt: dataHora("created_at").notNull().default(agoraUtc),
  },
  () => politicasCrud(nomesPermitir()),
).enableRLS();

export const familiasDocumentos = pgTable(
  "familias_documentos",
  {
    id: uuid("id").defaultRandom().notNull(),
    descricao: text("descricao").notNull(),
    createdAt: dataHora("created_at").defaultNow(),
  },
  // A PK guarda o nome da tabela de origem (familias_pop).
  (t) => [
    primaryKey({ name: "familias_pop_pkey", columns: [t.id] }),
    ...politicasCrud(nomesEmIngles("familias_documentos")),
  ],
).enableRLS();

export const tiposDocumentos = pgTable(
  "tipos_documentos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    descricao: text("descricao").notNull(),
    createdAt: dataHora("created_at").notNull().default(agoraUtc),
    familiaId: uuid("familia_id"),
  },
  (t) => [
    fk("tipos_documentos_familia_id_fkey", t.familiaId, familiasDocumentos.id, "set null"),
    ...politicasCrud(nomesPermitir()),
  ],
).enableRLS();

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    nome: text("nome").notNull(),
    cpfCnpj: text("cpf_cnpj").notNull(),
    telefone: text("telefone"),
    createdAt: dataHora("created_at").defaultNow(),
    updatedAt: dataHora("updated_at").defaultNow(),
    driveFolderId: text("drive_folder_id"),
    categoriaId: uuid("categoria_id"),
    observacoes: text("observacoes"),
  },
  (t) => [
    unique("clients_cpf_cnpj_key").on(t.cpfCnpj),
    fk("clients_categoria_id_fkey", t.categoriaId, categorias.id),
    ...politicasCrud(nomesEmIngles("clients")),
  ],
).enableRLS();

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clientId: uuid("client_id").notNull(),
    numero: text("numero").notNull(),
    tipo: uuid("tipo"),
    dataEmissao: date("data_emissao"),
    dataValidade: date("data_validade"),
    createdAt: dataHora("created_at").defaultNow(),
    updatedAt: dataHora("updated_at").defaultNow(),
    fileUrl: text("file_url"),
    fileName: text("file_name"),
  },
  (t) => [
    fk("documents_client_id_fkey", t.clientId, clients.id, "cascade"),
    fk("documents_tipo_fkey", t.tipo, tiposDocumentos.id, "set null"),
    ...politicasCrud(nomesEmIngles("documents")),
  ],
).enableRLS();

export const clientesTiposDocumentos = pgTable(
  "clientes_tipos_documentos",
  {
    clientId: uuid("client_id").notNull(),
    tipoDocumentoId: uuid("tipo_documento_id").notNull(),
    createdAt: dataHora("created_at").notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ name: "clientes_tipos_documentos_pkey", columns: [t.clientId, t.tipoDocumentoId] }),
    fk("clientes_tipos_documentos_client_id_fkey", t.clientId, clients.id, "cascade"),
    fk("clientes_tipos_documentos_tipo_documento_id_fkey", t.tipoDocumentoId, tiposDocumentos.id, "cascade"),
    ...politicasCrud(nomesUsuariosAutenticados(), { checarAtualizacao: true }),
  ],
).enableRLS();

export const fases = pgTable(
  "fases",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    descricao: text("descricao").notNull(),
    consultoria: boolean("consultoria").notNull().default(false),
    treinamento: boolean("treinamento").notNull().default(false),
    createdAt: dataHora("created_at").notNull().default(agoraUtc),
    updatedAt: dataHora("updated_at").notNull().default(agoraUtc),
  },
  () => [
    check("fases_consultoria_ou_treinamento", sql`(consultoria = true) OR (treinamento = true)`),
    ...politicasCrud(nomesUsuariosAutenticados("fases"), { checarAtualizacao: true }),
  ],
).enableRLS();

export const clientesFases = pgTable(
  "clientes_fases",
  {
    clientId: uuid("client_id").notNull(),
    faseId: uuid("fase_id").notNull(),
    concluido: boolean("concluido").notNull().default(false),
    concluidoEm: dataHora("concluido_em"),
    createdAt: dataHora("created_at").notNull().default(agoraUtc),
  },
  (t) => [
    primaryKey({ name: "clientes_fases_pkey", columns: [t.clientId, t.faseId] }),
    fk("clientes_fases_client_id_fkey", t.clientId, clients.id, "cascade"),
    fk("clientes_fases_fase_id_fkey", t.faseId, fases.id, "cascade"),
    ...politicasCrud(nomesUsuariosAutenticados("clientes_fases"), { checarAtualizacao: true }),
  ],
).enableRLS();

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { FORMAS_PAGAMENTO, TIPOS_LANCAMENTO } from "../../../types/entidades-banco/financeiro/dominio";
import { valoresDe } from "../../../utils/opcoes";
import { dataHora, fk, valorEm } from "./comum";
import { clients } from "./documental";

// Módulo portável: só fin_lancamentos.client_id aponta para fora dele.
// RLS ligado e sem policy: ninguém acessa pela sessão, só as rotas com o guard de perfil
// (bancoFinanceiro) pela service role. Totais e updated_at ficam no código, sem view nem trigger.

const dinheiro = (nome: string) => numeric(nome, { precision: 12, scale: 2 });
const tipoLancamento = () => text("tipo").notNull();
const checkTipo = (tabela: string) =>
  check(`${tabela}_tipo_check`, valorEm("tipo", valoresDe(TIPOS_LANCAMENTO)));

export const finCategorias = pgTable(
  "fin_categorias",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    descricao: text("descricao").notNull(),
    tipo: tipoLancamento(),
    ativo: boolean("ativo").notNull().default(true),
    createdAt: dataHora("created_at").notNull().defaultNow(),
  },
  (t) => [
    unique("fin_categorias_descricao_tipo_key").on(t.descricao, t.tipo),
    checkTipo("fin_categorias"),
  ],
).enableRLS();

export const finContas = pgTable(
  "fin_contas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    nome: text("nome").notNull(),
    saldoInicial: dinheiro("saldo_inicial").notNull().default("0"),
    dataSaldoInicial: date("data_saldo_inicial"),
    ativo: boolean("ativo").notNull().default(true),
    createdAt: dataHora("created_at").notNull().defaultNow(),
  },
  (t) => [unique("fin_contas_nome_key").on(t.nome)],
).enableRLS();

export const finLancamentos = pgTable(
  "fin_lancamentos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tipo: tipoLancamento(),
    descricao: text("descricao").notNull(),
    categoriaId: uuid("categoria_id").notNull(),
    contaId: uuid("conta_id").notNull(),
    valor: dinheiro("valor").notNull(),
    dataVencimento: date("data_vencimento").notNull(),
    dataPagamento: date("data_pagamento"),
    formaPagamento: text("forma_pagamento"),
    clientId: uuid("client_id"),
    fornecedor: text("fornecedor"),
    grupoId: uuid("grupo_id"),
    parcela: integer("parcela"),
    totalParcelas: integer("total_parcelas"),
    observacao: text("observacao"),
    createdAt: dataHora("created_at").notNull().defaultNow(),
    updatedAt: dataHora("updated_at").notNull().defaultNow(),
  },
  (t) => [
    fk("fin_lancamentos_categoria_id_fkey", t.categoriaId, finCategorias.id, "restrict"),
    fk("fin_lancamentos_conta_id_fkey", t.contaId, finContas.id, "restrict"),
    fk("fin_lancamentos_client_id_fkey", t.clientId, clients.id, "set null"),
    checkTipo("fin_lancamentos"),
    check("fin_lancamentos_valor_check", sql`${t.valor} > 0`),
    check(
      "fin_lancamentos_forma_pagamento_check",
      valorEm("forma_pagamento", valoresDe(FORMAS_PAGAMENTO)),
    ),
    check(
      "fin_lancamentos_parcela_check",
      sql`(${t.parcela} IS NULL AND ${t.totalParcelas} IS NULL) OR (${t.parcela} BETWEEN 1 AND ${t.totalParcelas})`,
    ),
    index("fin_lancamentos_data_vencimento_idx").on(t.dataVencimento),
    index("fin_lancamentos_client_id_idx").on(t.clientId),
    index("fin_lancamentos_grupo_id_idx").on(t.grupoId),
  ],
).enableRLS();

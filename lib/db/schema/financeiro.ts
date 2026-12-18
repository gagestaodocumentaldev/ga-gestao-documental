import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  pgView,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { FORMAS_PAGAMENTO, TIPOS_LANCAMENTO } from "../../../types/entidades-banco/financeiro/dominio";
import { valoresDe } from "../../../utils/opcoes";
import { dataHora, fk, politicasCrud, valorEm } from "./comum";
import { clients } from "./documental";

// Módulo portável: só fin_lancamentos.client_id aponta para fora dele.

const podeAcessar = sql`public.pode_acessar_financeiro()`;

const politicasFinanceiro = (tabela: string) =>
  politicasCrud(
    {
      leitura: `Financeiro pode visualizar ${tabela}`,
      insercao: `Financeiro pode inserir ${tabela}`,
      atualizacao: `Financeiro pode atualizar ${tabela}`,
      exclusao: `Financeiro pode excluir ${tabela}`,
    },
    { checarAtualizacao: true, condicao: podeAcessar },
  );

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
    ...politicasFinanceiro("fin_categorias"),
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
  (t) => [unique("fin_contas_nome_key").on(t.nome), ...politicasFinanceiro("fin_contas")],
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
    ...politicasFinanceiro("fin_lancamentos"),
  ],
).enableRLS();

// As views usam security_invoker para respeitar o RLS de quem consulta. "Hoje" é a data
// de Brasília: o servidor do banco roda em UTC e viraria o dia às 21h.

const hoje = sql.raw(`(now() AT TIME ZONE 'America/Sao_Paulo')::date`);
const comSinal = sql.raw(`CASE WHEN tipo = 'receita' THEN valor ELSE -valor END`);
const saldoInicialTotal = sql.raw(`(SELECT coalesce(sum(saldo_inicial), 0) FROM public.fin_contas)`);

/**
 * Um registro por mês com movimento. Previsto conta pelo vencimento (pago ou não) e
 * realizado pela data de pagamento. O saldo acumulado soma os saldos iniciais, o que já
 * foi pago e o que está em aberto: é o saldo projetado ao fim do mês.
 */
export const finFluxoMensal = pgView("fin_fluxo_mensal", {
  mes: date("mes").notNull(),
  receitasPrevistas: dinheiro("receitas_previstas").notNull(),
  receitasRealizadas: dinheiro("receitas_realizadas").notNull(),
  despesasPrevistas: dinheiro("despesas_previstas").notNull(),
  despesasRealizadas: dinheiro("despesas_realizadas").notNull(),
  saldoAcumulado: dinheiro("saldo_acumulado").notNull(),
})
  .with({ securityInvoker: true })
  .as(sql`
    WITH movimentos AS (
      SELECT date_trunc('month', data_vencimento)::date AS mes,
             CASE WHEN tipo = 'receita' THEN valor ELSE 0 END AS receita_prevista,
             CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END AS despesa_prevista,
             0 AS receita_realizada,
             0 AS despesa_realizada,
             CASE WHEN data_pagamento IS NULL THEN ${comSinal} ELSE 0 END AS efeito_saldo
        FROM public.fin_lancamentos
      UNION ALL
      SELECT date_trunc('month', data_pagamento)::date,
             0,
             0,
             CASE WHEN tipo = 'receita' THEN valor ELSE 0 END,
             CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END,
             ${comSinal}
        FROM public.fin_lancamentos
       WHERE data_pagamento IS NOT NULL
    ), por_mes AS (
      SELECT mes,
             sum(receita_prevista) AS receitas_previstas,
             sum(receita_realizada) AS receitas_realizadas,
             sum(despesa_prevista) AS despesas_previstas,
             sum(despesa_realizada) AS despesas_realizadas,
             sum(efeito_saldo) AS efeito_saldo
        FROM movimentos
       GROUP BY mes
    )
    SELECT mes,
           receitas_previstas,
           receitas_realizadas,
           despesas_previstas,
           despesas_realizadas,
           ${saldoInicialTotal} + sum(efeito_saldo) OVER (ORDER BY mes) AS saldo_acumulado
      FROM por_mes
  `);

/** Números dos cards do painel, em uma linha. */
export const finResumo = pgView("fin_resumo", {
  saldoInicial: dinheiro("saldo_inicial").notNull(),
  saldoAtual: dinheiro("saldo_atual").notNull(),
  aReceberMes: dinheiro("a_receber_mes").notNull(),
  aPagarMes: dinheiro("a_pagar_mes").notNull(),
  vencidoAReceber: dinheiro("vencido_a_receber").notNull(),
})
  .with({ securityInvoker: true })
  .as(sql`
    SELECT ${saldoInicialTotal} AS saldo_inicial,
           ${saldoInicialTotal} + coalesce(sum(${comSinal}) FILTER (WHERE data_pagamento IS NOT NULL), 0) AS saldo_atual,
           coalesce(sum(valor) FILTER (WHERE tipo = 'receita' AND data_pagamento IS NULL
             AND date_trunc('month', data_vencimento) = date_trunc('month', ${hoje})), 0) AS a_receber_mes,
           coalesce(sum(valor) FILTER (WHERE tipo = 'despesa' AND data_pagamento IS NULL
             AND date_trunc('month', data_vencimento) = date_trunc('month', ${hoje})), 0) AS a_pagar_mes,
           coalesce(sum(valor) FILTER (WHERE tipo = 'receita' AND data_pagamento IS NULL
             AND data_vencimento < ${hoje}), 0) AS vencido_a_receber
      FROM public.fin_lancamentos
  `);

/** Receitas vencidas e em aberto, por cliente. */
export const finInadimplentes = pgView("fin_inadimplentes", {
  clientId: uuid("client_id").notNull(),
  nome: text("nome").notNull(),
  quantidade: integer("quantidade").notNull(),
  total: dinheiro("total").notNull(),
  vencimentoMaisAntigo: date("vencimento_mais_antigo").notNull(),
})
  .with({ securityInvoker: true })
  .as(sql`
    SELECT c.id AS client_id,
           c.nome,
           count(*)::int AS quantidade,
           sum(l.valor) AS total,
           min(l.data_vencimento) AS vencimento_mais_antigo
      FROM public.fin_lancamentos l
      JOIN public.clients c ON c.id = l.client_id
     WHERE l.tipo = 'receita' AND l.data_pagamento IS NULL AND l.data_vencimento < ${hoje}
     GROUP BY c.id, c.nome
  `);

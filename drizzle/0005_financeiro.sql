CREATE TABLE "fin_categorias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"tipo" text NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fin_categorias_descricao_tipo_key" UNIQUE("descricao","tipo"),
	CONSTRAINT "fin_categorias_tipo_check" CHECK (tipo = ANY (ARRAY['receita'::text, 'despesa'::text]))
);
--> statement-breakpoint
ALTER TABLE "fin_categorias" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "fin_contas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"saldo_inicial" numeric(12, 2) DEFAULT '0' NOT NULL,
	"data_saldo_inicial" date,
	"ativo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fin_contas_nome_key" UNIQUE("nome")
);
--> statement-breakpoint
ALTER TABLE "fin_contas" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "fin_lancamentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tipo" text NOT NULL,
	"descricao" text NOT NULL,
	"categoria_id" uuid NOT NULL,
	"conta_id" uuid NOT NULL,
	"valor" numeric(12, 2) NOT NULL,
	"data_vencimento" date NOT NULL,
	"data_pagamento" date,
	"forma_pagamento" text,
	"client_id" uuid,
	"fornecedor" text,
	"grupo_id" uuid,
	"parcela" integer,
	"total_parcelas" integer,
	"observacao" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fin_lancamentos_tipo_check" CHECK (tipo = ANY (ARRAY['receita'::text, 'despesa'::text])),
	CONSTRAINT "fin_lancamentos_valor_check" CHECK ("fin_lancamentos"."valor" > 0),
	CONSTRAINT "fin_lancamentos_forma_pagamento_check" CHECK (forma_pagamento = ANY (ARRAY['pix'::text, 'boleto'::text, 'transferencia'::text, 'dinheiro'::text, 'cartao'::text])),
	CONSTRAINT "fin_lancamentos_parcela_check" CHECK (("fin_lancamentos"."parcela" IS NULL AND "fin_lancamentos"."total_parcelas" IS NULL) OR ("fin_lancamentos"."parcela" BETWEEN 1 AND "fin_lancamentos"."total_parcelas"))
);
--> statement-breakpoint
ALTER TABLE "fin_lancamentos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profiles" DROP CONSTRAINT "profiles_perfil_check";--> statement-breakpoint
ALTER TABLE "fin_lancamentos" ADD CONSTRAINT "fin_lancamentos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "public"."fin_categorias"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fin_lancamentos" ADD CONSTRAINT "fin_lancamentos_conta_id_fkey" FOREIGN KEY ("conta_id") REFERENCES "public"."fin_contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fin_lancamentos" ADD CONSTRAINT "fin_lancamentos_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fin_lancamentos_data_vencimento_idx" ON "fin_lancamentos" USING btree ("data_vencimento");--> statement-breakpoint
CREATE INDEX "fin_lancamentos_client_id_idx" ON "fin_lancamentos" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "fin_lancamentos_grupo_id_idx" ON "fin_lancamentos" USING btree ("grupo_id");--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_perfil_check" CHECK (perfil = ANY (ARRAY['desenvolvedor'::text, 'admin'::text, 'viewer'::text, 'financeiro'::text]));--> statement-breakpoint
CREATE VIEW "public"."fin_fluxo_mensal" WITH (security_invoker = true) AS (
    WITH movimentos AS (
      SELECT date_trunc('month', data_vencimento)::date AS mes,
             CASE WHEN tipo = 'receita' THEN valor ELSE 0 END AS receita_prevista,
             CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END AS despesa_prevista,
             0 AS receita_realizada,
             0 AS despesa_realizada,
             CASE WHEN data_pagamento IS NULL THEN CASE WHEN tipo = 'receita' THEN valor ELSE -valor END ELSE 0 END AS efeito_saldo
        FROM public.fin_lancamentos
      UNION ALL
      SELECT date_trunc('month', data_pagamento)::date,
             0,
             0,
             CASE WHEN tipo = 'receita' THEN valor ELSE 0 END,
             CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END,
             CASE WHEN tipo = 'receita' THEN valor ELSE -valor END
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
           (SELECT coalesce(sum(saldo_inicial), 0) FROM public.fin_contas) + sum(efeito_saldo) OVER (ORDER BY mes) AS saldo_acumulado
      FROM por_mes
  );--> statement-breakpoint
CREATE VIEW "public"."fin_inadimplentes" WITH (security_invoker = true) AS (
    SELECT c.id AS client_id,
           c.nome,
           count(*)::int AS quantidade,
           sum(l.valor) AS total,
           min(l.data_vencimento) AS vencimento_mais_antigo
      FROM public.fin_lancamentos l
      JOIN public.clients c ON c.id = l.client_id
     WHERE l.tipo = 'receita' AND l.data_pagamento IS NULL AND l.data_vencimento < (now() AT TIME ZONE 'America/Sao_Paulo')::date
     GROUP BY c.id, c.nome
  );--> statement-breakpoint
CREATE VIEW "public"."fin_resumo" WITH (security_invoker = true) AS (
    SELECT (SELECT coalesce(sum(saldo_inicial), 0) FROM public.fin_contas) AS saldo_inicial,
           (SELECT coalesce(sum(saldo_inicial), 0) FROM public.fin_contas) + coalesce(sum(CASE WHEN tipo = 'receita' THEN valor ELSE -valor END) FILTER (WHERE data_pagamento IS NOT NULL), 0) AS saldo_atual,
           coalesce(sum(valor) FILTER (WHERE tipo = 'receita' AND data_pagamento IS NULL
             AND date_trunc('month', data_vencimento) = date_trunc('month', (now() AT TIME ZONE 'America/Sao_Paulo')::date)), 0) AS a_receber_mes,
           coalesce(sum(valor) FILTER (WHERE tipo = 'despesa' AND data_pagamento IS NULL
             AND date_trunc('month', data_vencimento) = date_trunc('month', (now() AT TIME ZONE 'America/Sao_Paulo')::date)), 0) AS a_pagar_mes,
           coalesce(sum(valor) FILTER (WHERE tipo = 'receita' AND data_pagamento IS NULL
             AND data_vencimento < (now() AT TIME ZONE 'America/Sao_Paulo')::date), 0) AS vencido_a_receber
      FROM public.fin_lancamentos
  );--> statement-breakpoint
CREATE POLICY "Financeiro pode visualizar fin_categorias" ON "fin_categorias" AS PERMISSIVE FOR SELECT TO "authenticated" USING (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode inserir fin_categorias" ON "fin_categorias" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode atualizar fin_categorias" ON "fin_categorias" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (public.pode_acessar_financeiro()) WITH CHECK (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode excluir fin_categorias" ON "fin_categorias" AS PERMISSIVE FOR DELETE TO "authenticated" USING (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode visualizar fin_contas" ON "fin_contas" AS PERMISSIVE FOR SELECT TO "authenticated" USING (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode inserir fin_contas" ON "fin_contas" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode atualizar fin_contas" ON "fin_contas" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (public.pode_acessar_financeiro()) WITH CHECK (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode excluir fin_contas" ON "fin_contas" AS PERMISSIVE FOR DELETE TO "authenticated" USING (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode visualizar fin_lancamentos" ON "fin_lancamentos" AS PERMISSIVE FOR SELECT TO "authenticated" USING (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode inserir fin_lancamentos" ON "fin_lancamentos" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode atualizar fin_lancamentos" ON "fin_lancamentos" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (public.pode_acessar_financeiro()) WITH CHECK (public.pode_acessar_financeiro());--> statement-breakpoint
CREATE POLICY "Financeiro pode excluir fin_lancamentos" ON "fin_lancamentos" AS PERMISSIVE FOR DELETE TO "authenticated" USING (public.pode_acessar_financeiro());
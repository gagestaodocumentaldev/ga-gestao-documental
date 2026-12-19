DROP VIEW "public"."fin_fluxo_mensal";--> statement-breakpoint
DROP VIEW "public"."fin_inadimplentes";--> statement-breakpoint
DROP VIEW "public"."fin_resumo";--> statement-breakpoint
DROP POLICY "Financeiro pode visualizar fin_categorias" ON "fin_categorias" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode inserir fin_categorias" ON "fin_categorias" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode atualizar fin_categorias" ON "fin_categorias" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode excluir fin_categorias" ON "fin_categorias" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode visualizar fin_contas" ON "fin_contas" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode inserir fin_contas" ON "fin_contas" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode atualizar fin_contas" ON "fin_contas" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode excluir fin_contas" ON "fin_contas" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode visualizar fin_lancamentos" ON "fin_lancamentos" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode inserir fin_lancamentos" ON "fin_lancamentos" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode atualizar fin_lancamentos" ON "fin_lancamentos" CASCADE;--> statement-breakpoint
DROP POLICY "Financeiro pode excluir fin_lancamentos" ON "fin_lancamentos" CASCADE;
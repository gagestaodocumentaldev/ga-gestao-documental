-- O financeiro não usa mais lógica no banco: updated_at é gravado pelas rotas e o acesso
-- é decidido pelo guard de perfil. A função update_updated_at continua: as tabelas do
-- módulo documental usam.
DROP TRIGGER IF EXISTS fin_lancamentos_updated_at ON public.fin_lancamentos;
--> statement-breakpoint
DROP FUNCTION IF EXISTS public.pode_acessar_financeiro();

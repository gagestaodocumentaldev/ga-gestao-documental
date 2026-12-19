-- Usada pelas policies das tabelas fin_*, então vem antes delas. Espelha
-- podeAcessarFinanceiro (utils/permissoes.ts). search_path vazio: a função roda como dono
-- (security definer) e não deve resolver nomes pelo caminho de quem chama.
SET LOCAL check_function_bodies = off;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.pode_acessar_financeiro() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = ''
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND perfil IN ('admin', 'financeiro', 'desenvolvedor')
  );
$$;

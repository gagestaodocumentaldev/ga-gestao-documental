-- Funções usadas pelas policies e triggers. O Drizzle não declara function, então ficam
-- nesta migration custom, antes das tabelas. As funções em SQL leem `profiles`, que ainda
-- não existe aqui: sem validar o corpo, a ordem não importa (o pg_dump faz o mesmo).
SET LOCAL check_function_bodies = off;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.update_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin new.updated_at = now(); return new; end;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql SECURITY DEFINER
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND perfil IN ('admin', 'desenvolvedor')
  );
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.is_desenvolvedor() RETURNS boolean
    LANGUAGE sql SECURITY DEFINER
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND perfil = 'desenvolvedor'
  );
$$;

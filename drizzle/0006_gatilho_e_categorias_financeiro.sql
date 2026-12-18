-- O Drizzle não declara trigger; a função vem da 0000_funcoes.
CREATE TRIGGER fin_lancamentos_updated_at BEFORE UPDATE ON public.fin_lancamentos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
--> statement-breakpoint
-- Categorias iniciais (domínio, sem dado de cliente). Rodar de novo não duplica.
INSERT INTO public.fin_categorias (descricao, tipo) VALUES
  ('Consultoria', 'receita'),
  ('Treinamento', 'receita'),
  ('Mensalidade monitoramento', 'receita'),
  ('Renovação de documentos', 'receita'),
  ('Impressão', 'despesa'),
  ('Deslocamento', 'despesa'),
  ('Software', 'despesa'),
  ('Impostos', 'despesa'),
  ('Pró-labore', 'despesa'),
  ('Outros', 'despesa')
ON CONFLICT (descricao, tipo) DO NOTHING;

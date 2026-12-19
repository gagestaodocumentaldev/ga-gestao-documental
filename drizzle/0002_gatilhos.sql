-- Triggers de updated_at. O Drizzle não declara trigger; a função vem da 0000_funcoes.
CREATE TRIGGER clients_updated_at BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
--> statement-breakpoint
CREATE TRIGGER documents_updated_at BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
--> statement-breakpoint
CREATE TRIGGER fases_updated_at BEFORE UPDATE ON public.fases FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

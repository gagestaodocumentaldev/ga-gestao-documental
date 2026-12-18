-- A produção já recebeu esse rename à mão (supabase/migrations na master): só renomeia onde a coluna antiga ainda existe.
DO $$
BEGIN
	IF EXISTS (
		SELECT 1 FROM information_schema.columns
		WHERE table_schema = 'public' AND table_name = 'clients' AND column_name = 'cnpj'
	) THEN
		ALTER TABLE "clients" RENAME COLUMN "cnpj" TO "cpf_cnpj";
		ALTER TABLE "clients" DROP CONSTRAINT "clients_cnpj_key";
		ALTER TABLE "clients" ADD CONSTRAINT "clients_cpf_cnpj_key" UNIQUE("cpf_cnpj");
	END IF;
END $$;

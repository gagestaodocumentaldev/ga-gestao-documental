-- ------------------------------------------------------------
-- Cliente pode ser pessoa física: a coluna guarda CPF ou CNPJ.
-- ------------------------------------------------------------

ALTER TABLE "clients" RENAME COLUMN "cnpj" TO "cpf_cnpj";
ALTER TABLE "clients" DROP CONSTRAINT "clients_cnpj_key";
ALTER TABLE "clients" ADD CONSTRAINT "clients_cpf_cnpj_key" UNIQUE("cpf_cnpj");

/**
 * Garante o usuário de suporte depois das migrations (roda no `npm run db:migrate`).
 * Fica fora da migration SQL para a senha não ir ao git e para não escrever nas tabelas
 * internas do Supabase Auth: cria pela API admin, como a tela de usuários faz.
 * Idempotente: se o e-mail já existe, só confere o profile, sem mexer na senha.
 */
import { existsSync } from "node:fs";
import { createAdminClient } from "@/lib/supabase/admin";
import { buscarCredencialPorEmail, criarUsuario } from "@/lib/usuarios";

const VARIAVEIS = ["ADMIN_EMAIL", "ADMIN_NOME", "ADMIN_SENHA"] as const;
const PERFIL_SUPORTE = "desenvolvedor";

function falhar(mensagem: string): never {
  console.error(`[admin] ${mensagem}`);
  process.exit(1);
}

/** Ref do projeto (`https://<ref>.supabase.co`), que também aparece na connection string dele. */
function refDoProjeto(url: string | undefined) {
  return url ? new URL(url).hostname.split(".")[0] : null;
}

async function main() {
  if (existsSync(".env")) process.loadEnvFile(".env");

  const faltando = VARIAVEIS.filter((nome) => !process.env[nome]?.trim());
  if (faltando.length > 0) falhar(`defina no .env: ${faltando.join(", ")}`);

  // Sem isso, migrar outro banco com as chaves de produção criaria o admin em produção.
  const ref = refDoProjeto(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!ref || !process.env.DATABASE_URL?.includes(ref)) {
    console.warn("[admin] admin não criado: a DATABASE_URL não é do projeto de NEXT_PUBLIC_SUPABASE_URL.");
    return;
  }

  const email = process.env.ADMIN_EMAIL!.trim();
  const nome = process.env.ADMIN_NOME!.trim();
  // O script não tem sessão: grava o profile com a service role.
  const admin = createAdminClient();

  const existente = await buscarCredencialPorEmail(email);
  if (existente) {
    const { error } = await admin
      .from("profiles")
      .upsert({ id: existente.id, nome, perfil: PERFIL_SUPORTE }, { ignoreDuplicates: true });
    if (error) falhar(`erro ao conferir o profile de ${email}: ${error.message}`);
    console.log(`[admin] ${email} já existia; profile conferido.`);
    return;
  }

  const criado = await criarUsuario(admin, {
    email,
    senha: process.env.ADMIN_SENHA!,
    nome,
    perfil: PERFIL_SUPORTE,
  });
  if (criado.erro) falhar(`erro ao criar ${email}: ${criado.erro.message}`);
  console.log(`[admin] ${email} criado com perfil ${PERFIL_SUPORTE}.`);
}

main().catch((erro: unknown) => falhar(erro instanceof Error ? erro.message : String(erro)));

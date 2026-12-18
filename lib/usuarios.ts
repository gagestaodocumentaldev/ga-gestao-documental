import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PerfilAcesso } from "@/types/entidades-banco/usuario";

interface NovoUsuario {
  email: string;
  senha: string;
  nome: string;
  perfil: PerfilAcesso;
}

/** Erro do Auth ou do banco, com o `code` que o `respostaErroBanco` traduz. */
interface ErroCriacao {
  code?: string;
  message: string;
}

type Resultado = { id: string; erro?: never } | { id?: never; erro: ErroCriacao };

/**
 * Cria a credencial no Supabase Auth e o profile. `clientePerfis` grava o profile:
 * na API é o cliente da sessão, para o RLS exigir que quem cria seja admin.
 * Se o profile falhar, a credencial é desfeita para não sobrar usuário sem perfil.
 */
export async function criarUsuario(
  clientePerfis: SupabaseClient,
  { email, senha, nome, perfil }: NovoUsuario,
): Promise<Resultado> {
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });
  if (error) return { erro: error };

  const { error: erroPerfil } = await clientePerfis
    .from("profiles")
    .insert({ id: data.user.id, nome, perfil });

  if (erroPerfil) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { erro: erroPerfil };
  }

  return { id: data.user.id };
}

/** O Supabase Auth pagina em 50 por padrão; percorre todas as páginas. */
export async function buscarCredencialPorEmail(email: string) {
  const admin = createAdminClient();
  const alvo = email.toLowerCase();

  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;

    const encontrado = data.users.find((u) => u.email?.toLowerCase() === alvo);
    if (encontrado || data.users.length < 1000) return encontrado ?? null;
  }
}

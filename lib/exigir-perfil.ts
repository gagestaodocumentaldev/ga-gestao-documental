import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import { createAdminClient } from "@/lib/supabase/admin";

export type RegraPerfil = (perfil: string) => boolean;

/**
 * Guard dos Route Handlers: devolve 403 se o perfil do usuário logado não passar.
 * Obrigatório nas rotas que usam a service role, que ignora o RLS.
 *
 *   const negado = await exigirPerfil(ehAdmin);
 *   if (negado) return negado;
 */
export async function exigirPerfil(pode: RegraPerfil) {
  const { perfil } = await getCurrentUser();
  return pode(perfil) ? null : NextResponse.json({ error: "Acesso negado" }, { status: 403 });
}

/**
 * Service role atrás do guard, para tabelas em que o código decide o acesso: elas ficam
 * com RLS ligado e sem policy, então só passam por aqui.
 *
 *   const { negado, supabase } = await bancoDoPerfil(podeAcessarFinanceiro);
 *   if (negado) return negado;
 */
export async function bancoDoPerfil(pode: RegraPerfil) {
  const negado = await exigirPerfil(pode);
  return negado ? { negado, supabase: null } : { negado: null, supabase: createAdminClient() };
}

/** Guard de layout/página (Server Component): manda para o início quem não pode ver. */
export async function exigirPerfilNaPagina(pode: RegraPerfil) {
  const { perfil } = await getCurrentUser();
  if (!pode(perfil)) redirect("/");
}

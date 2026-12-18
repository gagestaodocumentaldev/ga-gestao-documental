import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";

type RegraPerfil = (perfil: string) => boolean;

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

/** Guard de layout/página (Server Component): manda para o início quem não pode ver. */
export async function exigirPerfilNaPagina(pode: RegraPerfil) {
  const { perfil } = await getCurrentUser();
  if (!pode(perfil)) redirect("/");
}

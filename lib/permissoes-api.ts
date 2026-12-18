import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/get-current-user";

/**
 * Guard dos Route Handlers: devolve 403 se o perfil do usuário logado não passar.
 * Obrigatório nas rotas que usam a service role, que ignora o RLS.
 *
 *   const negado = await exigirPerfil(ehAdmin);
 *   if (negado) return negado;
 */
export async function exigirPerfil(pode: (perfil: string) => boolean) {
  const { perfil } = await getCurrentUser();
  return pode(perfil) ? null : NextResponse.json({ error: "Acesso negado" }, { status: 403 });
}

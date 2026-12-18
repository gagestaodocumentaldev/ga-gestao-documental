// Espelham as funções SQL usadas nas policies (public.is_admin): a tela esconde o que
// o banco já bloqueia.

const PERFIS_ADMIN = ["admin", "desenvolvedor"];

export function ehAdmin(perfil: string): boolean {
  return PERFIS_ADMIN.includes(perfil);
}

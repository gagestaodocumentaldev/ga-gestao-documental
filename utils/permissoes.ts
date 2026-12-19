// Espelham as funções SQL das policies: a tela esconde o que o banco já bloqueia.

const PERFIS_ADMIN = ["admin", "desenvolvedor"];
const PERFIS_FINANCEIRO = ["admin", "financeiro", "desenvolvedor"];

/** Espelha public.is_admin(). */
export function ehAdmin(perfil: string): boolean {
  return PERFIS_ADMIN.includes(perfil);
}

/** Espelha public.pode_acessar_financeiro(). */
export function podeAcessarFinanceiro(perfil: string): boolean {
  return PERFIS_FINANCEIRO.includes(perfil);
}

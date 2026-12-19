
const PERFIS_ADMIN = ["admin", "desenvolvedor"];
const PERFIS_FINANCEIRO = ["admin", "financeiro", "desenvolvedor"];

/** Espelha public.is_admin(), usada pelas policies do módulo documental. */
export function ehAdmin(perfil: string): boolean {
  return PERFIS_ADMIN.includes(perfil);
}

/** Única regra de acesso ao financeiro: as rotas aplicam com bancoDoPerfil (as tabelas não têm policy). */
export function podeAcessarFinanceiro(perfil: string): boolean {
  return PERFIS_FINANCEIRO.includes(perfil);
}

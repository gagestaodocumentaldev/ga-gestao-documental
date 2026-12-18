// A ordem é a da constraint profiles_perfil_check (lib/db/schema/documental.ts).
export const PERFIS_ACESSO = [
  { valor: "desenvolvedor", label: "Desenvolvedor (Acesso Sistema)" },
  { valor: "admin", label: "Administrador (Acesso Total)" },
  { valor: "viewer", label: "Visualizador (Apenas Leitura)" },
  { valor: "financeiro", label: "Financeiro (Leitura + Módulo Financeiro)" },
] as const;

export type PerfilAcesso = (typeof PERFIS_ACESSO)[number]["valor"];

export const PERFIS_GERENCIAVEIS = PERFIS_ACESSO.filter(
  (p) => p.valor !== "desenvolvedor",
);

export interface UsuarioForm {
  id: string;
  email: string;
  nome: string;
  perfil: PerfilAcesso;
  senha?: string;
}

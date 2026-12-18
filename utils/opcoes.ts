/** Lista de opções `{ valor, label }` (dropdowns) reduzida aos valores (checks do banco). */
export const valoresDe = <T extends { valor: string }>(opcoes: readonly T[]) =>
  opcoes.map((o) => o.valor);

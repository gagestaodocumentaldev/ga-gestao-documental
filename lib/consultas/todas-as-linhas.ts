import { PostgrestError } from "@supabase/supabase-js";

// O Supabase corta cada resposta em 1000 linhas (max-rows do PostgREST).
const LINHAS_POR_PAGINA = 1000;

interface Pagina<T> {
  data: T[] | null;
  error: PostgrestError | null;
}

/**
 * Lê a tabela inteira, de página em página. `pagina` recebe o intervalo do `.range` e
 * precisa de uma ordem estável (ex.: `.order("id")`), senão linhas se repetem entre páginas.
 */
export async function todasAsLinhas<T>(
  pagina: (de: number, ate: number) => PromiseLike<Pagina<T>>,
): Promise<{ data: T[]; error: null } | { data: null; error: PostgrestError }> {
  const linhas: T[] = [];
  for (let de = 0; ; de += LINHAS_POR_PAGINA) {
    const { data, error } = await pagina(de, de + LINHAS_POR_PAGINA - 1);
    if (error) return { data: null, error };
    linhas.push(...(data ?? []));
    if ((data?.length ?? 0) < LINHAS_POR_PAGINA) return { data: linhas, error: null };
  }
}

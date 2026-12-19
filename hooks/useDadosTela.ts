"use client";

import { useCallback, useState } from "react";

/**
 * Carrega a tela pelo endpoint agregador (`/dados`): `carregar` serve de fetchFn do
 * useCrud (devolve a lista principal) e guarda as listas auxiliares em `listas`.
 * `buscar` precisa ser estável (useCallback ou função de módulo).
 */
export function useDadosTela<D extends object, K extends keyof D>(
  buscar: () => Promise<D>,
  chavePrincipal: K,
  listasVazias: Omit<D, K>,
) {
  const [listas, setListas] = useState(listasVazias);

  const carregar = useCallback(async () => {
    const dados = await buscar();
    const { [chavePrincipal]: principal, ...demais } = dados;
    setListas(demais as Omit<D, K>);
    return principal;
  }, [buscar, chavePrincipal]);

  return { listas, carregar };
}

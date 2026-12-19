interface Envio {
  method: "POST" | "PUT" | "DELETE";
  corpo?: unknown;
}

/** fetch para os Route Handlers: devolve o JSON ou lança Error com a mensagem da API. */
export async function requisitar<T>(url: string, erroPadrao: string, envio?: Envio): Promise<T> {
  const res = await fetch(url, {
    method: envio?.method,
    ...(envio?.corpo !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(envio.corpo),
    }),
  });
  const dados = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(dados.error || erroPadrao);
  return dados as T;
}

/** Funções do useCrud para um recurso servido por lib/rotas-crud.ts. */
export function servicoCrud<T extends { id: string }>(url: string, chaveLista: string, nome: string) {
  return {
    pesquisar: async () =>
      (await requisitar<Record<string, T[]>>(url, `Erro ao buscar ${nome}`))[chaveLista] ?? [],
    criar: (item: Partial<T>) =>
      requisitar<T>(url, `Erro ao criar ${nome}`, { method: "POST", corpo: item }),
    atualizar: (id: string, item: Partial<T>) =>
      requisitar<T>(`${url}/${id}`, `Erro ao atualizar ${nome}`, { method: "PUT", corpo: item }),
    deletar: async (id: string) => {
      await requisitar(`${url}/${id}`, `Erro ao excluir ${nome}`, { method: "DELETE" });
    },
  };
}

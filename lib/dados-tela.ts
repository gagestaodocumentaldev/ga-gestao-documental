import { NextResponse } from "next/server";
import { respostaErroBanco } from "@/lib/erro-banco";

interface ResultadoConsulta {
  data: unknown;
  error: { code?: string; message: string } | null;
}

/**
 * Endpoint agregador (`/dados`): roda as consultas da tela em paralelo no servidor e
 * devolve tudo numa resposta só, em vez de uma requisição por lista no navegador.
 * A chave de cada consulta vira a chave no JSON; lista vazia quando não há dado.
 */
export async function respostaDadosTela(consultas: Record<string, PromiseLike<ResultadoConsulta>>) {
  const chaves = Object.keys(consultas);
  const resultados = await Promise.all(Object.values(consultas));

  const erro = resultados.find((r) => r.error)?.error;
  if (erro) return respostaErroBanco(erro);

  return NextResponse.json(Object.fromEntries(chaves.map((chave, i) => [chave, resultados[i].data ?? []])));
}

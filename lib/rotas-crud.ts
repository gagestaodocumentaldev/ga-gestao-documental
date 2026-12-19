import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MensagensErro, respostaErroBanco } from "@/lib/erro-banco";

/** Cadastro simples servido pelas rotas genéricas (RLS no banco decide quem acessa). */
export interface RecursoCrud {
  tabela: string;
  /** Chave da lista na resposta do GET. */
  chaveLista: string;
  /** Únicas colunas aceitas do corpo: id, datas de controle etc. ficam de fora. */
  campos: readonly string[];
  ordem: string;
  select?: string;
  /** Rota da tela, revalidada após mudança. */
  caminho: string;
  mensagens?: MensagensErro;
}

interface ContextoId {
  params: Promise<{ id: string }>;
}

export function escolherCampos(corpo: Record<string, unknown>, campos: readonly string[]) {
  return Object.fromEntries(campos.filter((c) => c in corpo).map((c) => [c, corpo[c]]));
}

/** `export const { GET, POST } = rotasColecao(recurso)` em `app/api/<recurso>/route.ts`. */
export function rotasColecao(recurso: RecursoCrud) {
  const select = recurso.select ?? "*";

  return {
    async GET() {
      const supabase = await createClient();
      const { data, error } = await supabase.from(recurso.tabela).select(select).order(recurso.ordem);
      if (error) return respostaErroBanco(error, recurso.mensagens);
      return NextResponse.json({ [recurso.chaveLista]: data });
    },

    async POST(request: NextRequest) {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from(recurso.tabela)
        .insert(escolherCampos(await request.json(), recurso.campos))
        .select(select)
        .single();
      if (error) return respostaErroBanco(error, recurso.mensagens);
      revalidatePath(recurso.caminho);
      return NextResponse.json(data, { status: 201 });
    },
  };
}

/** `export const { PUT, DELETE } = rotasItem(recurso)` em `app/api/<recurso>/[id]/route.ts`. */
export function rotasItem(recurso: RecursoCrud) {
  const select = recurso.select ?? "*";

  return {
    async PUT(request: NextRequest, { params }: ContextoId) {
      const { id } = await params;
      const supabase = await createClient();
      const { data, error } = await supabase
        .from(recurso.tabela)
        .update(escolherCampos(await request.json(), recurso.campos))
        .eq("id", id)
        .select(select)
        .single();
      if (error) return respostaErroBanco(error, recurso.mensagens);
      revalidatePath(recurso.caminho);
      return NextResponse.json(data);
    },

    async DELETE(_request: NextRequest, { params }: ContextoId) {
      const { id } = await params;
      const supabase = await createClient();
      const { error } = await supabase.from(recurso.tabela).delete().eq("id", id);
      if (error) return respostaErroBanco(error, recurso.mensagens);
      revalidatePath(recurso.caminho);
      return NextResponse.json({ success: true });
    },
  };
}

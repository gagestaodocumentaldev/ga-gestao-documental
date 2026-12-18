import { SELECT_DOCUMENTO } from "@/lib/consultas/cadastros";
import { respostaErroBanco } from "@/lib/erro-banco";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

type DocumentPayload = {
  client_id?: string;
  numero?: string;
  tipo?: string;
  data_emissao?: string;
  data_validade?: string;
  file_url?: string;
  file_name?: string;
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page")) || 1;
  const rows = Number(searchParams.get("rows")) || 10;
  const termo = searchParams.get("termo") || "";
  const client_id = searchParams.get("client_id") || "";
  const all = searchParams.get("all") === "true";

  const supabase = await createClient();

  const from = (page - 1) * rows;
  const to = from + rows - 1;

  let query = supabase
    .from("documents")
    .select(SELECT_DOCUMENTO, {
      count: "exact",
    });

  if (termo) {
    query = query.ilike("numero", `%${termo}%`);
  }

  if (client_id) {
    query = query.eq("client_id", client_id);
  }

  const incluirSemValidade = searchParams.get("incluir_sem_validade") === "true";
  if (!incluirSemValidade) {
    query = query.not("data_validade", "is", null);
  }

  query = query.order("data_validade");
  if (!all) {
    query = query.range(from, to);
  }

  const { data, error, count } = await query;

  if (error) {
    return respostaErroBanco(error);
  }

  return NextResponse.json({ documents: data, totalRecords: count ?? 0 });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as DocumentPayload;

  const supabase = await createClient();

  const payload = {
    client_id: body.client_id,
    numero: body.numero,
    tipo: body.tipo,
    data_emissao: body.data_emissao,
    data_validade: body.data_validade,
    file_url: body.file_url,
    file_name: body.file_name,
  };

  const { data, error } = await supabase
    .from("documents")
    .insert(payload)
    .select("*, client:clients(*), tipo:tipos_documentos(*)")
    .single();

  if (error) {
    return respostaErroBanco(error);
  }

  revalidatePath("/tabelas");

  return NextResponse.json(data, { status: 201 });
}

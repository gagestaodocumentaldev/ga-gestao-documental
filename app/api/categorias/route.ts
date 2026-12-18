import { respostaErroBanco } from "@/lib/erro-banco";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categorias")
    .select("id, descricao, created_at")
    .order("descricao");

  if (error) {
    return respostaErroBanco(error);
  }

  const categorias = (data ?? []).map((cat) => ({
    id: cat.id,
    descricao: cat.descricao,
    created_at: cat.created_at,
  }));

  return NextResponse.json({ categorias, totalRecords: categorias.length });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    descricao: string;
  };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categorias")
    .insert({ descricao: body.descricao })
    .select()
    .single();

  if (error) {
    return respostaErroBanco(error);
  }

  revalidatePath("/categorias");

  return NextResponse.json(data, { status: 201 });
}

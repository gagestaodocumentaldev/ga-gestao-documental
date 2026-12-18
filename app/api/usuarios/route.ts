import { exigirPerfil } from "@/lib/permissoes-api";
import { ehAdmin } from "@/utils/permissoes";
import { respostaErroBanco } from "@/lib/erro-banco";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { UsuarioForm } from "@/types/entidades-banco/usuario";
import { criarUsuario } from "@/lib/usuarios";

export async function GET() {
  const negado = await exigirPerfil(ehAdmin);
  if (negado) return negado;
  const admin = createAdminClient();
  const supabase = await createClient();

  const [{ data: authData, error: authError }, { data: profiles, error: profilesError }] =
    await Promise.all([
      admin.auth.admin.listUsers(),
      supabase.from("profiles").select("id, nome, perfil, created_at"),
    ]);

  if (authError) return respostaErroBanco(authError);
  if (profilesError) return respostaErroBanco(profilesError);

  const profilesMap = new Map(profiles?.map((p) => [p.id, p]));

  const usuarios: UsuarioForm[] = authData.users
    .map((u) => {
      const profile = profilesMap.get(u.id);
      return {
        id: u.id,
        email: u.email ?? "",
        nome: profile?.nome ?? "",
        perfil: (profile?.perfil ?? "viewer") as UsuarioForm["perfil"],
      };
    })
    .filter((u) => u.perfil !== "desenvolvedor");

  return NextResponse.json({ usuarios });
}

export async function POST(request: NextRequest) {
  const negado = await exigirPerfil(ehAdmin);
  if (negado) return negado;
  const body = (await request.json()) as UsuarioForm;

  const resultado = await criarUsuario(await createClient(), {
    email: body.email,
    senha: body.senha ?? "",
    nome: body.nome,
    perfil: body.perfil,
  });

  if (resultado.erro) return respostaErroBanco(resultado.erro);

  revalidatePath("/usuarios");

  return NextResponse.json({ id: resultado.id }, { status: 201 });
}

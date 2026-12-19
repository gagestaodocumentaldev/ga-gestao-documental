import { NextResponse } from "next/server";

/** Formato mínimo do erro do Supabase (Postgres via PostgREST ou Auth). */
interface ErroBanco {
  code?: string;
  message: string;
}

export interface MensagensErro {
  unique?: string;
  foreignKey?: string;
}

const VIOLACAO_UNIQUE = "23505";
const VIOLACAO_FOREIGN_KEY = "23503";
const VIOLACAO_CHECK = "23514";
const SEM_PERMISSAO_RLS = "42501";
const EMAIL_JA_CADASTRADO = "email_exists";
const SENHA_FRACA = "weak_password";

/** Resposta de erro no formato que os services leem (`{ error }`). */
export const respostaErro = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

/**
 * Traduz o erro do banco numa resposta HTTP legível para o toast. O texto cru da
 * constraint revelaria tabelas e colunas a quem abre o DevTools: fica só no log.
 */
export function respostaErroBanco(error: ErroBanco, mensagens: MensagensErro = {}) {
  switch (error.code) {
    case VIOLACAO_UNIQUE:
      return respostaErro(mensagens.unique ?? "Já existe um registro com essa descrição", 409);
    case VIOLACAO_FOREIGN_KEY:
      return respostaErro(mensagens.foreignKey ?? "Registro está em uso e não pode ser excluído", 409);
    case VIOLACAO_CHECK:
      return respostaErro("Valor fora do permitido para este campo", 400);
    case SEM_PERMISSAO_RLS:
      return respostaErro("Sem permissão para esta operação", 403);
    case EMAIL_JA_CADASTRADO:
      return respostaErro("Já existe um usuário com esse e-mail", 409);
    case SENHA_FRACA:
      return respostaErro("Senha fraca: use ao menos 6 caracteres", 400);
  }

  console.error("[erro-banco]", error.code, error.message);
  return respostaErro("Erro interno. Tente novamente em instantes", 500);
}

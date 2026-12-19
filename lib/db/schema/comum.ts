import { sql, type SQL } from "drizzle-orm";
import { foreignKey, pgPolicy, timestamp, type PgColumn } from "drizzle-orm/pg-core";
import { authenticatedRole } from "drizzle-orm/supabase";

/** Expressão de check `coluna = ANY (ARRAY[...])`, no formato que o Postgres devolve. */
export const valorEm = (coluna: string, valores: readonly string[]) =>
  sql.raw(`${coluna} = ANY (ARRAY[${valores.map((v) => `'${v}'::text`).join(", ")}])`);

export const dataHora = (nome: string) => timestamp(nome, { withTimezone: true, mode: "string" });

/** Default das tabelas mais antigas; as novas usam `now()`. */
export const agoraUtc = sql`timezone('utc'::text, now())`;

type AcaoExclusao = "cascade" | "restrict" | "set null";

/** FK com o nome que o banco já usa (o padrão do Drizzle geraria outro). */
export const fk = (nome: string, coluna: PgColumn, referencia: PgColumn, aoExcluir?: AcaoExclusao) => {
  const chave = foreignKey({ name: nome, columns: [coluna], foreignColumns: [referencia] });
  return aoExcluir ? chave.onDelete(aoExcluir) : chave;
};

interface NomesPoliticas {
  leitura: string;
  insercao: string;
  atualizacao: string;
  exclusao: string;
}

interface OpcoesPoliticas {
  /** Algumas tabelas declaram `with check` no update; sem ele o Postgres usa o `using`. */
  checarAtualizacao?: boolean;
  condicao?: SQL;
}

/** CRUD completo para quem tem a condição (por padrão, qualquer usuário autenticado). */
export function politicasCrud(
  nomes: NomesPoliticas,
  { checarAtualizacao = false, condicao = sql`true` }: OpcoesPoliticas = {},
) {
  return [
    pgPolicy(nomes.leitura, { for: "select", to: authenticatedRole, using: condicao }),
    pgPolicy(nomes.insercao, { for: "insert", to: authenticatedRole, withCheck: condicao }),
    pgPolicy(nomes.atualizacao, {
      for: "update",
      to: authenticatedRole,
      using: condicao,
      ...(checarAtualizacao && { withCheck: condicao }),
    }),
    pgPolicy(nomes.exclusao, { for: "delete", to: authenticatedRole, using: condicao }),
  ];
}

// As policies existentes nasceram com três padrões de nome. Os nomes ficam como estão no
// banco: é por eles que uma migration futura altera ou remove a policy.

export const nomesPermitir = (): NomesPoliticas => ({
  leitura: "Permitir leitura para usuários autenticados",
  insercao: "Permitir inserção para usuários autenticados",
  atualizacao: "Permitir atualização para usuários autenticados",
  exclusao: "Permitir exclusão para usuários autenticados",
});

export const nomesEmIngles = (tabela: string): NomesPoliticas => ({
  leitura: `authenticated users can select ${tabela}`,
  insercao: `authenticated users can insert ${tabela}`,
  atualizacao: `authenticated users can update ${tabela}`,
  exclusao: `authenticated users can delete ${tabela}`,
});

export const nomesUsuariosAutenticados = (sufixo?: string): NomesPoliticas => {
  const fim = sufixo ? ` ${sufixo}` : "";
  return {
    leitura: `Usuários autenticados podem visualizar${fim}`,
    insercao: `Usuários autenticados podem inserir${fim}`,
    atualizacao: `Usuários autenticados podem atualizar${fim}`,
    exclusao: `Usuários autenticados podem excluir${fim}`,
  };
};

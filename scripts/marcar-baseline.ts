/**
 * Marca as migrations da base como já aplicadas num banco que já tinha a estrutura
 * antes do Drizzle (o dev e a produção). Grava só o registro em
 * drizzle.__drizzle_migrations, sem executar o SQL. Roda uma vez por banco:
 * `npm run db:baseline`. Banco novo não precisa: `npm run db:migrate` cria tudo.
 */
import { existsSync, readFileSync } from "node:fs";
import { readMigrationFiles } from "drizzle-orm/migrator";
import postgres from "postgres";

/** Última migration que reproduz o banco existente; as seguintes rodam pelo db:migrate. */
const ULTIMA_DA_BASE = "0003_dados_iniciais";
const PASTA_MIGRATIONS = "./drizzle";

function falhar(mensagem: string): never {
  console.error(`[baseline] ${mensagem}`);
  process.exit(1);
}

function migrationsDaBase() {
  // O journal dá a ordem e o tag; o hash vem do mesmo leitor que o migrate usa.
  const journal = JSON.parse(
    readFileSync(`${PASTA_MIGRATIONS}/meta/_journal.json`, "utf8"),
  ) as { entries: { tag: string }[] };
  const quantidade = journal.entries.findIndex((e) => e.tag === ULTIMA_DA_BASE) + 1;
  if (quantidade === 0) falhar(`migration ${ULTIMA_DA_BASE} não está no journal`);
  return readMigrationFiles({ migrationsFolder: PASTA_MIGRATIONS }).slice(0, quantidade);
}

async function main() {
  if (existsSync(".env")) process.loadEnvFile(".env");
  if (!process.env.DATABASE_URL) falhar("defina DATABASE_URL no .env");

  const sql = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} });
  try {
    const [{ existe }] = await sql`select to_regclass('public.profiles') is not null as existe`;
    if (!existe) falhar("banco sem a estrutura do sistema: use `npm run db:migrate`.");

    await sql`create schema if not exists drizzle`;
    await sql`create table if not exists drizzle.__drizzle_migrations (
      id serial primary key, hash text not null, created_at bigint)`;

    const [{ total }] = await sql`select count(*)::int as total from drizzle.__drizzle_migrations`;
    if (total > 0) falhar(`o banco já tem ${total} migration(s) registrada(s); nada a fazer.`);

    const migrations = migrationsDaBase();
    await sql.begin(async (tx) => {
      for (const { hash, folderMillis } of migrations) {
        await tx`insert into drizzle.__drizzle_migrations (hash, created_at) values (${hash}, ${folderMillis})`;
      }
    });
    console.log(`[baseline] ${migrations.length} migrations marcadas como aplicadas (até ${ULTIMA_DA_BASE}).`);
  } finally {
    await sql.end();
  }
}

main().catch((erro: unknown) => falhar(erro instanceof Error ? erro.message : String(erro)));

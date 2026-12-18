# Implantação do banco (Drizzle)

O banco é declarado em `lib/db/schema/` e versionado em `drizzle/`. Três situações:

| Situação | Comando |
|---|---|
| Banco que já existia antes do Drizzle (dev e produção atuais) | `npm run db:baseline`, uma vez |
| Mudança de schema no dia a dia | `npm run db:generate` e `npm run db:migrate` |
| Banco novo (outro host ou outra conta Supabase) | passo a passo abaixo |

## Variáveis (`.env`)

- `DATABASE_URL`: connection string do pooler do Supabase em **modo sessão (porta 5432)**. O modo transação (6543) não suporta prepared statements, e o drizzle-kit usa prepared statements no migrate.
- `ADMIN_EMAIL`, `ADMIN_NOME` e `ADMIN_SENHA`: usuário de suporte (perfil `desenvolvedor`) que o `db:migrate` garante no final. Se alguma faltar, o migrate aplica as migrations e só depois falha: preencha e rode `npm run db:admin`.

## Banco existente: baseline

O dev e a produção já tinham as tabelas quando o Drizzle entrou. As migrations `0000`–`0003` reproduzem esse estado, e o `db:baseline` só registra que elas já estão aplicadas, sem executá-las.

1. Apontar `DATABASE_URL` para o banco.
2. **Produção:** antes, conferir que a estrutura bate com a do dev:
   ```bash
   pg_dump "$URL_DEV"  --schema-only --schema=public --no-owner --no-privileges > dev.sql
   pg_dump "$URL_PROD" --schema-only --schema=public --no-owner --no-privileges > prod.sql
   diff dev.sql prod.sql
   ```
   Diferenças esperadas: só `handle_new_user` (função órfã) e `rls_auto_enable` (criada pelo próprio Supabase).
3. `npm run db:baseline`. O script recusa banco sem a estrutura do sistema e banco que já tem migrations registradas.
4. `npm run db:migrate`, que aplica o que veio depois da `0003` (por exemplo, o módulo financeiro).

Estado: o **dev** já está com o baseline marcado (2026-12-17). A **produção** ainda não.

## Banco novo (troca de host ou de conta)

O destino precisa ser um projeto **Supabase**: as policies usam `auth.uid()` e o papel `authenticated`, e `profiles` aponta para `auth.users`.

1. Criar o projeto e pegar a connection string do pooler (modo sessão, porta 5432).
2. No `.env`, trocar `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` e `DATABASE_URL` pelas do projeto novo.
3. `npm run db:migrate`: cria a estrutura, as funções, os triggers e os cadastros de domínio (`0003_dados_iniciais`), e por fim o usuário de suporte.
4. Copiar os dados do banco antigo:
   ```bash
   npm run db:transferir -- "$URL_ORIGEM" "$URL_DESTINO"
   ```
   - Copia `auth.users` e `auth.identities` (os usuários entram com a mesma senha) e todo o schema `public`.
   - **Esvazia o destino antes:** a origem é a fonte da verdade, inclusive dos cadastros que a `0003` inseriu. Isso também apaga o usuário de suporte criado no passo 3; ele volta com `npm run db:admin`, se não existir na origem.
   - Grava tudo numa transação (se falhar, o destino continua como estava) e, no final, compara as contagens de origem e destino.
5. `npm run db:admin` e subir o app apontando para o projeto novo.

## Trazer os dados da produção para o dev

```bash
npm run db:transferir -- --sem-usuarios "$URL_PRODUCAO" "$URL_DEV"
```

- Só lê a produção. No dev, substitui os cadastros (clientes, documentos, fases, tipos...) pelos da produção; `auth` e `profiles` ficam, e cada um continua entrando com o usuário do dev.
- Tabelas que a produção ainda não tem (um módulo novo) ficam como estão no dev. As que apontam para clientes são esvaziadas junto (ex.: `fin_lancamentos`).
- **Google Drive:** os documentos copiados guardam os ids dos arquivos da produção. Se o dev usa a mesma conta do Drive, excluir um documento ou cliente no dev apaga o arquivo da produção. Usar outra conta/pasta no dev, ou não excluir nada lá.
- Os dados são pessoais (LGPD): não sair do banco de dev, nem ir para print, log ou git.

**Por que os dados de cliente não ficam numa migration:** clientes, documentos e usuários são dados pessoais (LGPD) e não devem ir para o git. Além disso, `profiles` depende de `auth.users`, que nenhuma migration cria.

**Arquivos no Google Drive** não mudam: os documentos guardam o id do arquivo no Drive, que continua o mesmo.

## Mudanças de schema

1. Alterar `lib/db/schema/*.ts`.
2. `npm run db:generate`: gera a próxima migration em `drizzle/`.
3. SQL que o schema não expressa (function, trigger, dados) vai numa migration custom: `npm run db:generate -- --custom --name <nome>`, e o arquivo gerado é preenchido à mão.
4. **Nunca editar migration já aplicada:** o migrate confere o hash do arquivo.
5. `npm run db:migrate` no dev; na produção, quem roda é o Lucas.

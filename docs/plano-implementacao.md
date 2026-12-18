# Plano de implementação: Fundação + Módulo Financeiro

> **Como usar:** implementar uma etapa por vez no branch `feat-financeiro`, na ordem da tabela abaixo. Cada etapa termina com o checklist "Pronto quando" passando e um commit. Para retomar com o Claude: "vamos fazer a Etapa N do docs/plano-implementacao.md".


> **Status (2026-12-17, branch `feat-financeiro`):** Fase A (A0–A5) e Fase 1 do financeiro (Etapas 1–10) implementadas, com as migrations 0004–0006 aplicadas só no **dev**. A Etapa 0 (conversa com a Hanny) não aconteceu: as categorias são as do item 6 da Etapa 1. A Fase 2 espera o feedback da Hanny.

## Ordem

| # | Etapa | Por que nessa posição |
|---|-------|-----------------------|
| A0 | Bug dos cards do dashboard | rápido e isolado, vai para produção já |
| A1 | Drizzle (baseline do banco atual) | o financeiro (Etapa 1) já nasce no `schema.ts` |
| A2 | Tema GA claro/escuro | todas as telas novas já nascem no tema |
| A3 | Acabamento: botões em relevo, tags suaves, cards | depende das variáveis do A2 |
| A4 | Carregamento e navegação | independente, pequeno |
| A5 | Utilitários: `respostaErroBanco`, `ValorOuTraco`, versão no rodapé | usados nas Etapas 4–9 |
| 0–16 | Módulo financeiro | apoiado na Fase A |

**Por que a Fase A vem antes:** o financeiro cria tabelas e telas novas. Feito antes, nasceria em SQL solto e no visual antigo, e precisaria ser refeito. As etapas da Fase A trazem do `ltech-automate-dashboard` (pasta irmã) o que já funciona lá: Drizzle, temas, botões, loading e tratamento de erro.

---

# FASE A: Fundação

## Context

- Os cards do dashboard estão com o ícone fora do centro e mostram `0` enquanto carregam.
- O sistema usa o tema padrão do PrimeReact (`lara-light-indigo`), sem a identidade da GA Soluções (marinho + dourado do site da Hanny).
- O banco evolui por arquivos SQL soltos em duas pastas (`migrations/` e `supabase/migrations/`), sem como subir um banco novo do zero. A partir de agora, **todo o banco é declarado e migrado pelo Drizzle**.

## Etapa A0: Bug dos cards do dashboard

**Causa:**
- [summary-cards.tsx](../app/(main)/_components/dashboard/summary-cards/summary-cards.tsx) usa `rounded-2xl flex items-center justify-center`, que são classes do **Tailwind**. O Tailwind só é importado em [app/globals.css](../app/globals.css), que ninguém carrega. As classes não existem, e o ícone fica preso no canto do `p-tag`.
- [page.tsx](../app/(main)/page.tsx) inicia `documentos` com `[]`: os cards mostram `0` e a tabela não mostra o spinner. Isso fere a regra "undefined = carregando" do AGENTS.md.

**Correção:**
1. No box do ícone, trocar pelas classes do PrimeFlex: `border-round-xl flex align-items-center justify-content-center p-0`.
2. `useState<Documento[] | undefined>()`. Enquanto for `undefined`, o card mostra `<Skeleton>` no lugar do número e a tabela recebe `undefined`. O tipo de `TabelaDashboard.documentos` passa a aceitar `undefined`.
3. Opcional: trocar o ternário encadeado do título por um mapa status → rótulo.

**Pronto quando:** o ícone fica centrado em todas as larguras (`lg:col-6`, `xl:col-3`) e o card mostra skeleton, nunca `0`, durante a carga.

## Etapa A1: Drizzle

Modelo: o ltech (`drizzle.config.ts`, `lib/db/schema.ts`, `drizzle/`, `scripts/garantir-admin.ts`).

**Decisão:** o Drizzle declara o schema e gera/aplica as migrations, e as queries continuam no `supabase-js`. O RLS do GA depende da sessão do usuário (`auth.uid()`). O cliente `drizzle()` conecta como `postgres` e ignoraria o RLS, o que obrigaria a reescrever a segurança na aplicação.

1. `npm i drizzle-orm postgres` e `npm i -D drizzle-kit tsx`. `drizzle.config.ts` igual ao do ltech, com `DATABASE_URL` (pooler, porta 5432, modo sessão).
2. Scripts no `package.json`: `db:generate`, `db:migrate` (migrate + `garantir-admin`), `db:admin` e `db:studio`. **Não** incluir `db:push`.
3. `npx drizzle-kit pull` contra o dev → limpar e mover para `lib/db/schema.ts`:
   - `pgPolicy` e `.enableRLS()` nas tabelas com policy;
   - `authUsers` via `pgSchema("auth")`, só para a FK de `profiles` (como no ltech).
4. **Migrations:**
   - `0000_base_ga`: estrutura gerada do `schema.ts`.
   - `0001_funcoes_gatilhos` (`--custom`): `update_updated_at()` e os triggers `clients_updated_at`, `documents_updated_at` e `fases_updated_at`. O Drizzle não declara function nem trigger.
   - `0002_dados_iniciais` (`--custom`): os **dados de domínio** (`categorias`, `familias_documentos`, `tipos_documentos`, `fases` e o que mais for cadastro fixo) como `INSERT ... ON CONFLICT DO NOTHING`, gerados com `pg_dump --data-only --inserts -t <tabela> ...`.
5. **Dados do cliente não vão para a migration.** Clientes, documentos, `clientes_*` e `profiles` contêm dados pessoais (LGPD) e não devem ir para o git. Além disso, `profiles` depende de `auth.users`, que a migration não cria. Para trocar de host ou conta:
   - `scripts/transferir-dados.sh`: `pg_dump --data-only` dos schemas `public` (sem as tabelas do `drizzle`) e `auth` do banco de origem e `psql` no destino, **depois** do `db:migrate`;
   - passo a passo em `docs/implantacao.md` (variáveis, ordem dos comandos, conferência).
6. **Baseline:** o dev e a produção já têm as tabelas. `scripts/marcar-baseline.ts` grava 0000–0002 em `drizzle.__drizzle_migrations` (hash sha256 do arquivo + `created_at` do journal), sem executá-las. Roda uma vez no dev e uma vez na produção. Num banco novo, roda só `db:migrate`.
7. `scripts/garantir-admin.ts` adaptado: cria o usuário `ADMIN_EMAIL`/`ADMIN_NOME`/`ADMIN_SENHA` com `perfil = 'desenvolvedor'` em `profiles`. É idempotente: não mexe na senha de quem já existe.
8. As pastas `migrations/` e `supabase/migrations/` e o `supabase/schema.sql` viram histórico: **apagar só com a confirmação do Lucas** (o git guarda o histórico).
9. **AGENTS.md:** nova seção "Banco de dados" (adaptada do ltech):
   - o schema fica em `lib/db/schema.ts`;
   - mudança = editar o schema + `npm run db:generate`;
   - SQL que o schema não expressa (function, trigger, dados) vai em `npm run db:generate -- --custom --name <nome>`;
   - nunca editar migration já aplicada;
   - **quem aplica é o Lucas** (`npm run db:migrate`), e o Claude não roda `db:migrate` nem `db:push` em produção.

   Atualizar também a memória `project_db_schema.md`.

**Pronto quando:**
- `db:generate` não gera diff contra o `schema.ts`;
- um Postgres vazio (local ou um projeto Supabase de teste) sobe com `db:migrate` + `transferir-dados.sh`, e o app funciona apontando para ele;
- o dev e a produção ficam com o baseline marcado.

## Etapa A2: Tema GA claro/escuro

Modelo: o motor de temas do ltech (`styles/themes/_engine` com o lara vendorizado, `styles/themes/_brand/*`, `utils/temaUtil.ts`, o `aplicarTema` do `layout/context/layoutcontext.tsx` e o script `temas` do `package.json`).

- **Uma tonalidade só (`ga`)**: `TONALIDADES = ["ga"]`, temas `ga-light` e `ga-dark`. Sem dialog "Aparência", só o botão sol/lua na topbar. A estrutura aceita outra tonalidade no futuro sem retrabalho.
- **Paleta** (`_tokens.scss` → `$ga-marinho-*` e `$ga-dourado-*`, escalas 50–950, conferidas com um verificador de contraste):
  - **Claro:** fundo `#F9FAFB`, cards brancos, ação primária em **marinho** (~`#13254A`) com texto branco. O **dourado** é só destaque: indicador do menu ativo, título "GA SOLUÇÕES", detalhes. Dourado sobre branco não passa 4.5:1 em texto.
  - **Escuro:** fundo marinho profundo (~`#0B1630`), cards um tom acima (~`#13254A`) e ação primária em **dourado** (~`#C9A24A`) com texto marinho, como os botões do site.
  - As severidades (vencido, crítico, a vencer e válido) continuam semânticas (vermelho, laranja, azul e verde). O laranja do "crítico" se afasta do dourado em matiz, para não serem confundidos.
- **Fonte:** Montserrat via `next/font` (o site usa uma sans geométrica semelhante).
- **Root layout:** [app/layout.tsx](../app/layout.tsx) deixa de ser `"use client"` e passa a Server Component:
  - lê o cookie `tema_aparencia` com `cookies()` (conferir a API em `node_modules/next/dist/docs/`);
  - põe `<link id="theme-link">` no `<head>`, mais o prefetch do outro modo;
  - leva `PrimeReactProvider`/`LayoutProvider` para `app/providers.tsx` (client), como no ltech;
  - sai o import do `lara-light-indigo`. Sem cookie, vale `ga-light`.
- **CSS:** o GA usa só o PrimeFlex. Remover o Tailwind morto (`app/globals.css`, `@tailwindcss/postcss`, `tailwindcss`, `postcss.config.mjs`), que foi a causa do bug do A0. Se o bundler reescrever o `light-dark()` do PrimeFlex, declarar as variáveis `--lightningcss-*` nos `_root-*.scss` (como no ltech).
- **Logo:** pendente com o Lucas, que vai mandar o arquivo da logo GA (SVG ou PNG) para a topbar e o login. O login ganha o visual do site (marinho + dourado).
- **Cores fixas:** cor fixa em componente sai e dá lugar a `var(--...)`. Exemplos: [summary-cards.tsx](../app/(main)/_components/dashboard/summary-cards/summary-cards.tsx) e o que o `grep -rn '#[0-9a-fA-F]\{6\}' app layout components` achar.
- **AGENTS.md:** seção "Temas", adaptada do ltech.

**Pronto quando:** o sol/lua troca o tema sem flash, o F5 mantém a escolha e todas as telas (tabelas, dialogs, toasts, login) ficam legíveis nos dois modos.

## Etapa A3: Acabamento visual

- Portar do ltech:
  - `_relevo.scss`: botões em relevo, hover que levanta, clique que assenta, `focus-visible` e `prefers-reduced-motion`;
  - `_overrides.scss`: outlined neutro, disabled neutro e área de toque de 42px no mobile;
  - `_severities-*`: **tags suaves** (fundo translúcido + texto no tom da cor).
- Cards do dashboard viram `components/cartaoResumo.tsx`, que é reutilizado no painel financeiro (Etapa 9):
  - fundo `surface-card` e ícone/faixa na cor da severidade;
  - borda na cor quando ativo e hover com elevação;
  - `role="button"`, `tabIndex={0}` e Enter/Espaço (acessibilidade).

**Pronto quando:** botões, tags e cards ficam consistentes nos dois modos e passam no contraste AA.

## Etapa A4: Carregamento e navegação

- [app/(main)/loading.tsx](../app/(main)/loading.tsx): skeleton de card + tabela (igual ao do ltech) no lugar de "Carregando...".
- **Menu com a rota pendente:** `navegandoPara`/`iniciarNavegacao` no `LayoutContext` e a classe `pending-route` no [AppMenuitem.tsx](../layout/AppMenuitem.tsx). Portar do ltech, commit `ab6c425`. Durante a navegação, só o destino fica marcado.

**Pronto quando:** o clique no menu marca o destino na hora e a tela mostra skeleton até carregar.

## Etapa A5: Utilitários de qualidade

- `lib/erro-banco.ts` → `respostaErroBanco(error, mensagens?)`:
  - Postgres 23505/23503 → 409 com texto legível;
  - o resto vira 500 genérico, com o detalhe só no log do servidor.

  Aplicar nas rotas `app/api/*` existentes.
- `components/valorOuTraco.tsx` no lugar dos `<span className="text-color-secondary">—</span>` repetidos. Atualizar a regra do AGENTS.md.
- **Versão no rodapé:** `NEXT_PUBLIC_VERSAO_APP` vem do `version` do `package.json` via `next.config.ts`. Cada entrega incrementa com `npm version patch --no-git-tag-version`.

**Pronto quando:** excluir um registro em uso mostra "Registro está em uso..." no toast, e o rodapé mostra a versão.

**Backlog (fora da Fase A):** a lista em cartões no mobile do `TabelaGenerica` (`components/listaCartoesTabela.tsx` do ltech).

---

# MÓDULO FINANCEIRO (Fluxo de Caixa)

## Context

A Hanny (GA Soluções) vende **consultoria** e **treinamento** para clínicas e cobra mensalidade para monitorar documentos (modelo misto). O sistema cobre a operação, mas não tem nada financeiro, e ela pediu "fluxo de caixa": quanto entra, quanto sai, quando, quem deve e se o mês fecha positivo.

**Diferencial:** cada documento que vai vencer é uma receita futura de renovação. Ligar o vencimento à previsão de caixa (Fase 2) é o que nenhuma planilha faz.

**Decisões fechadas:**
- v1 = receber + pagar + saldo projetado.
- Núcleo reutilizável em outros projetos.
- Perfil novo `financeiro`.
- Gateway de cobrança só na Fase 3.

## Regras que valem para todas as etapas

- **Pré-requisito:** Fase A concluída.
- **Portabilidade:** tudo do módulo fica em `fin_*` (banco), `lib/db/schema/financeiro.ts`, `app/(main)/financeiro/`, `app/api/financeiro/`, `services/financeiro/` e `types/entidades-banco/financeiro/`. O único acoplamento é `fin_lancamentos.client_id`.
- **Banco pelo Drizzle:** tabelas, checks, índices, RLS e view no `schema.ts` + `npm run db:generate`. Função SQL, trigger e seed em migration `--custom`. Quem aplica é o Lucas.
- **Dinheiro** em `numeric(12,2)`. As somas do painel vêm do SQL (view), nunca de `reduce` no JS.
- **Status derivado** (pago / vencido / a vencer), nunca gravado no banco. Exibido com as tags suaves do tema.
- **Erros das APIs** via `respostaErroBanco` ([lib/erro-banco.ts](../lib/erro-banco.ts)). Campos vazios via `ValorOuTraco`.
- **Seguir o padrão CRUD do AGENTS.md:**
  - página shell + `_components/tabela-*.tsx` auto-suficiente;
  - `useCrud(itemVazio, fetchFn)` ([hooks/useCrud.tsx](../hooks/useCrud.tsx));
  - `TabelaGenerica` ([components/tabelaGenerica.tsx](../components/tabelaGenerica.tsx));
  - modelos: [tabela-tipodocumento.tsx](../app/(main)/tipodocumento/_components/tabela-tipodocumento.tsx), [services/tipodocumento-service.ts](../services/tipodocumento-service.ts) e [app/api/tipos-documentos/route.ts](../app/api/tipos-documentos/route.ts).
- **Reusar** `formatCurrency` ([utils/numberUtil.ts](../utils/numberUtil.ts)) e `formatDate` ([utils/dateUtil.ts](../utils/dateUtil.ts)).
- **Antes de usar qualquer API do Next 16**, ler `node_modules/next/dist/docs/` (exigência do AGENTS.md).

---

## FASE 0: Validação (sem código)

### Etapa 0: Conversa com a Hanny (~20 min)
Perguntas a levar:
1. Quais contas ela usa (bancos, caixa físico)? Qual o saldo de cada uma hoje?
2. Valores típicos de consultoria, treinamento e mensalidade. Ela parcela? Em quantas vezes?
3. Quais são as principais despesas fixas e variáveis?
4. O que ela quer ver primeiro ao abrir a tela?
5. Hoje ela controla onde? Se for planilha, **pedir uma cópia**: vira seed e massa de teste.

Aproveitar e mostrar o tema novo (Fase A) para ela aprovar as cores.

**Pronto quando:** as respostas estiverem anotadas e as categorias e contas iniciais definidas. Se a resposta mudar algo deste plano, ajustar antes da Etapa 1.

---

## FASE 1: MVP

### Etapa 1: Banco de dados (Drizzle)
**Arquivos:** `lib/db/schema/financeiro.ts` (exportado pelo `lib/db/schema.ts`) e as migrations geradas em `drizzle/`.

1. **Perfil:** no `schema.ts`, a constraint `profiles_perfil_check` passa a incluir `'financeiro'`.
2. **Função** `public.pode_acessar_financeiro()` (migration `--custom`): `security definer`, `stable`, retorna true se o `perfil` de `auth.uid()` em `profiles` for admin, financeiro ou desenvolvedor.
3. **Tabelas** (no `financeiro.ts`):
   - `fin_categorias`: `id`, `descricao`, `tipo` (check: receita | despesa), `ativo bool default true`, `created_at`.
   - `fin_contas`: `id`, `nome`, `saldo_inicial numeric(12,2) default 0`, `data_saldo_inicial date`, `ativo`, `created_at`.
   - `fin_lancamentos`:
     - `id`, `tipo` (check), `descricao`, `categoria_id` (FK restrict), `conta_id` (FK restrict)
     - `valor numeric(12,2)` (check > 0), `data_vencimento date not null`, `data_pagamento date null`, `forma_pagamento text null`
     - `client_id` (FK `clients`, on delete set null), `fornecedor text null`
     - `grupo_id uuid null`, `parcela int null`, `total_parcelas int null`
     - `observacao text null`, `created_at`, `updated_at`
     - índices em `data_vencimento`, `client_id` e `grupo_id`
   - trigger de `updated_at` em `fin_lancamentos` (migration `--custom`, reusando o `update_updated_at()` da A1).
4. **RLS** nas 3 tabelas: `.enableRLS()` + `pgPolicy` de select, insert, update e delete com `using/withCheck: sql\`public.pode_acessar_financeiro()\``. A função precisa existir antes das policies: gerar a migration `--custom` da função **antes** da migration das tabelas.
5. **View `fin_fluxo_mensal`:** `pgView("fin_fluxo_mensal").with({ securityInvoker: true })`, para respeitar o RLS. Por mês, `receitas_previstas`, `receitas_realizadas`, `despesas_previstas`, `despesas_realizadas` e `saldo_acumulado` (soma dos saldos iniciais das contas + realizado + previsto em aberto).
6. **Seed das categorias** (migration `--custom`, ou as que saírem da Etapa 0):
   - Receitas: Consultoria, Treinamento, Mensalidade monitoramento, Renovação de documentos
   - Despesas: Impressão, Deslocamento, Software, Impostos, Pró-labore, Outros
7. Atualizar a memória `project_db_schema.md`.

**Pronto quando:**
- `db:generate` não tem diff pendente;
- o Lucas aplica com `db:migrate` no dev sem erro;
- um usuário `viewer` recebe 0 linhas e erro no insert em `fin_*`, e `admin` consegue inserir e ler.

### Etapa 2: Permissões e navegação
1. `utils/permissoes.ts` → `podeAcessarFinanceiro(perfil: string): boolean` (admin, financeiro e desenvolvedor), espelhando a função SQL.
2. Perfil "Financeiro" no dropdown de [tabela-usuarios.tsx](../app/(main)/usuarios/_components/tabela-usuarios.tsx) (`PERFIS_GERENCIAVEIS`) e no tipo de [types/entidades-banco/usuario.ts](../types/entidades-banco/usuario.ts).
3. [layout/AppMenu.tsx](../layout/AppMenu.tsx): nova seção "Financeiro" (Painel, Lançamentos, Categorias, Contas), visível só com `podeAcessarFinanceiro(perfil)`.
4. `app/(main)/financeiro/layout.tsx` (Server Component): `getCurrentUser()` e `redirect("/")` se não tiver permissão.
5. Decidir com o Lucas o que o perfil `financeiro` vê no resto do sistema. Sugestão: o mesmo que `viewer`.

**Pronto quando:** um `viewer` não vê o menu e é redirecionado ao abrir `/financeiro`; um `financeiro` vê o menu.

### Etapa 3: Tipos e utilitários
1. `types/entidades-banco/financeiro/`: `categoriaFinanceira.ts`, `contaFinanceira.ts`, `lancamento.ts` (com relações opcionais: `fin_categorias`, `fin_contas`, `clients`) e `fluxoMensal.ts`. Onde der, derivar do schema com `typeof finLancamentos.$inferSelect`.
2. `utils/lancamento-status.ts` → `calcularStatusLancamento(lancamento)` retorna `{ status: "pago" | "vencido" | "a_vencer", label, severity, icon }`. Segue o formato de [utils/document-status.ts](../utils/document-status.ts) e é usado com `<Tag>`.

**Pronto quando:** os tipos compilam (`npx tsc --noEmit`).

### Etapa 4: CRUD de Categorias financeiras
- `app/api/financeiro/categorias/route.ts` (GET, POST) e `[id]/route.ts` (PUT, DELETE), com erros via `respostaErroBanco`.
- `services/financeiro/categoria-financeira-service.ts`
- `app/(main)/financeiro/categorias/page.tsx` + `_components/tabela-categorias-financeiras.tsx`
- Campos: descrição, tipo (Dropdown receita/despesa), ativo (InputSwitch). A coluna tipo usa `<Tag>` verde ou vermelha.

**Pronto quando:** criar, editar e excluir funcionam. Excluir uma categoria em uso mostra no toast a mensagem do `respostaErroBanco`.

### Etapa 5: CRUD de Contas
Mesmo padrão da Etapa 4, em `.../financeiro/contas`. Campos: nome, saldo inicial (`InputNumber` mode currency, locale pt-BR), data do saldo inicial (`Calendar`) e ativo.

**Pronto quando:** o CRUD funciona e os valores aparecem com `formatCurrency`.

### Etapa 6: Lançamentos, CRUD básico (à vista)
- API `app/api/financeiro/lancamentos/route.ts`:
  - GET com query params opcionais `tipo`, `de`, `ate`, `client_id`, `categoria_id`, fazendo join de categoria, conta e cliente;
  - POST.
- `[id]/route.ts`: PUT e DELETE.
- Service: `services/financeiro/lancamento-service.ts`.
- Tela `app/(main)/financeiro/lancamentos/` + `_components/tabela-lancamentos.tsx`:
  - **colunas:** vencimento, descrição, cliente/fornecedor (`ValorOuTraco`), categoria, valor (verde para receita, vermelho para despesa), status (`Tag` via `calcularStatusLancamento`);
  - **filtros no topo:** tipo (SelectButton), período (Calendar range), status e cliente;
  - **form:** tipo, descrição, categoria (filtrada pelo tipo), conta, valor, vencimento, cliente (Dropdown com filtro, só para receita), fornecedor (texto, só para despesa) e observação;
  - categorias e contas para os dropdowns são buscadas em `abrirNovo()`/`editar()` (regra do AGENTS.md).
- Se o dialog crescer, extrair a lógica para `hooks/useLancamentos.tsx` (padrão de [useDocumentosCliente.tsx](../hooks/useDocumentosCliente.tsx)).

**Pronto quando:** dá para cadastrar receita e despesa à vista, e os filtros funcionam.

### Etapa 7: Parcelamento e mensalidade
- No form, um campo "Repetição":
  - **À vista**;
  - **Parcelado em N vezes:** divide o valor e joga o resto dos centavos na 1ª parcela;
  - **Mensal por N meses:** repete o valor cheio.
- O POST recebe `repeticao` e `quantidade`. O server gera N linhas com o mesmo `grupo_id`, vencimentos mês a mês (cuidado com dia 31 → último dia do mês) e a descrição com o sufixo "(2/6)".
- A lógica de geração fica em uma função pura no route handler, ou em `lib/financeiro/gerar-parcelas.ts` se ficar grande, para dar para testar.
- Na tabela, coluna "Parcela" (`2/6`). Excluir/editar afeta **só a linha**. Ação extra: "Excluir parcelas futuras em aberto do grupo".

**Pronto quando:** "3x de R$ 1.000,00" gera 3 linhas de R$ 333,34 / 333,33 / 333,33 e "mensal por 12" gera 12 linhas.

### Etapa 8: Baixa e estorno
- `app/api/financeiro/lancamentos/[id]/baixa/route.ts`:
  - POST `{ data_pagamento, conta_id, forma_pagamento }`;
  - DELETE estorna (limpa `data_pagamento`).
- Na tabela, ação via `acoesExtras` do `useCrud`: botão "Baixar" (dialog com data padrão hoje, conta e forma: PIX, boleto, transferência, dinheiro, cartão). Em lançamento pago, o botão vira "Estornar", com `ConfirmDialog`.

**Pronto quando:** baixar muda o status para pago e estornar volta para vencido ou a vencer.

### Etapa 9: Painel `/financeiro`
1. `npm install chart.js` (dependência do `Chart` do PrimeReact).
2. API `app/api/financeiro/painel/route.ts` (GET) devolve:
   - **cards:** saldo atual (saldo inicial + realizado), a receber no mês, a pagar no mês, total vencido a receber;
   - **série dos 12 meses**, vinda de `fin_fluxo_mensal`;
   - **top 5 inadimplentes:** receitas vencidas agrupadas por cliente.
3. `app/(main)/financeiro/page.tsx` + `_components/painel-financeiro.tsx`:
   - cards com `components/cartaoResumo.tsx` (Etapa A3);
   - `Chart` combinado: barras de entradas × saídas mais linha de saldo projetado, com cores vindas das variáveis do tema (portar `hooks/useTemaGraficos.ts` do ltech);
   - `DataTable` com os inadimplentes.

**Pronto quando:** os números do painel batem com uma conta manual feita em planilha com cerca de 10 lançamentos mistos, e o gráfico fica legível nos dois temas.

### Etapa 10: QA da Fase 1 e entrega
- Rodar o roteiro de verificação abaixo, `npm run lint` e `npm run build`.
- Incrementar a versão (`npm version patch --no-git-tag-version`).
- Demonstrar para a Hanny com os dados dela (seed da Etapa 0) e colher o feedback antes da Fase 2.

---

## FASE 2: Integração com o domínio (o diferencial)

### Etapa 11: Financeiro no cliente
- No dialog/painel do cliente, uma aba "Financeiro" com os lançamentos (endpoint da Etapa 6 com `client_id`) e um resumo (em aberto, vencido, pago no ano).
- Na lista de clientes, uma `Tag` "Inadimplente" quando houver receita vencida (só para quem tem permissão).

### Etapa 12: Oportunidades de renovação
- Tela `/financeiro/oportunidades`: documentos com `data_validade` nos próximos 90 dias, agrupados por cliente. Reusar `calculateDocumentStatus` de [utils/document-status.ts](../utils/document-status.ts).
- Botão "Gerar cobrança de renovação": abre o form de lançamento pré-preenchido (cliente, categoria Renovação, vencimento sugerido).
- O resultado aparece no saldo projetado do painel.

### Etapa 13: Gatilho pelas fases
- Ao concluir uma fase de consultoria ou treinamento no acompanhamento ([useAcompanhamentoFases.tsx](../hooks/useAcompanhamentoFases.tsx)), um toast com a ação "Gerar cobrança?" (só para quem tem permissão).

---

## FASE 3: Automação (após validar o uso)
- **Etapa 14:** gateway Asaas (boleto + PIX) com geração de cobrança e webhook `app/api/financeiro/webhooks/asaas/route.ts` para baixa automática.
- **Etapa 15:** lembretes de vencimento ao cliente via n8n (WhatsApp/e-mail).
- **Etapa 16:** exportação Excel para o contador e DRE simplificado por categoria.

---

## Pendências para decidir durante a implementação
- Arquivo da logo GA (SVG/PNG) para a topbar e o login (Etapa A2).
- Apagar `migrations/`, `supabase/migrations/` e `supabase/schema.sql` depois do baseline (Etapa A1).
- O que o perfil `financeiro` vê fora do módulo (Etapa 2).
- Remover o CRUD órfão `pecas` ([tabelaPecas.tsx](../app/(main)/tabelas/_components/tabelaPecas.tsx), `app/api/pecas`): só com confirmação do Lucas.

## Verificação

### Fase A
1. Dashboard: os cards mostram skeleton na carga, o ícone fica centrado e o clique filtra a tabela.
2. Banco: um Postgres vazio sobe com `db:migrate` + `transferir-dados.sh`, e o app funciona contra ele.
3. Tema: alternar sol/lua em todas as telas, dar F5 e conferir o contraste AA dos textos e botões nos dois modos.
4. Excluir um registro em uso mostra a mensagem legível no toast.
5. `npm run lint` e `npm run build` sem erros.

### Fase 1 do financeiro (roteiro final)
1. **Como `viewer`:**
   - sem menu Financeiro;
   - `/financeiro` redireciona;
   - `fetch('/api/financeiro/lancamentos')` retorna lista vazia (o RLS barra).
2. **Como `financeiro`:** cadastrar uma conta com saldo inicial de R$ 5.000, uma receita "3x R$ 1.000", uma mensalidade de "R$ 300 por 12 meses" e uma despesa vencida de R$ 200.
3. **Baixar a 1ª parcela:** o saldo atual vai a R$ 6.000,00 menos as despesas pagas, e o previsto do mês cai.
4. **Conferir o gráfico de 12 meses** contra uma planilha feita à mão.
5. `npm run lint` e `npm run build` sem erros.

# Plano de implementação: Módulo Financeiro (Fluxo de Caixa)

> **Como usar:** implementar uma etapa por vez no branch `feat-financeiro`. Cada etapa termina com o checklist "Pronto quando" passando e um commit. Para retomar com o Claude: "vamos fazer a Etapa N do docs/financeiro/plano-implementacao.md".

## Context

A Hanny (GA Soluções) vende **consultoria** e **treinamento** para clínicas e cobra mensalidade para monitorar documentos (modelo misto). O sistema cobre a operação, mas não tem nada financeiro, e ela pediu "fluxo de caixa": quanto entra, quanto sai, quando, quem deve e se o mês fecha positivo.

**Diferencial:** cada documento que vai vencer é uma receita futura de renovação. Ligar o vencimento à previsão de caixa (Fase 2) é o que nenhuma planilha faz.

**Decisões fechadas:**
- v1 = receber + pagar + saldo projetado.
- Núcleo reutilizável em outros projetos.
- Perfil novo `financeiro`.
- Gateway de cobrança só na Fase 3.

## Regras que valem para todas as etapas

- **Portabilidade:** tudo do módulo fica em `fin_*` (banco), `app/(main)/financeiro/`, `app/api/financeiro/`, `services/financeiro/` e `types/entidades-banco/financeiro/`. O único acoplamento é `fin_lancamentos.client_id`.
- **Dinheiro** em `numeric(12,2)`. As somas do painel vêm do SQL (view), nunca de `reduce` no JS.
- **Status derivado** (pago / vencido / a vencer), nunca gravado no banco.
- **Seguir o padrão CRUD do AGENTS.md:**
  - página shell + `_components/tabela-*.tsx` auto-suficiente;
  - `useCrud(itemVazio, fetchFn)` ([hooks/useCrud.tsx](hooks/useCrud.tsx));
  - `TabelaGenerica` ([components/tabelaGenerica.tsx](components/tabelaGenerica.tsx));
  - modelos: [tabela-tipodocumento.tsx](app/(main)/tipodocumento/_components/tabela-tipodocumento.tsx), [services/tipodocumento-service.ts](services/tipodocumento-service.ts) e [app/api/tipos-documentos/route.ts](app/api/tipos-documentos/route.ts).
- **Reusar** `formatCurrency` ([utils/numberUtil.ts](utils/numberUtil.ts)) e `formatDate` ([utils/dateUtil.ts](utils/dateUtil.ts)).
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

**Pronto quando:** as respostas estiverem anotadas e as categorias e contas iniciais definidas. Se a resposta mudar algo deste plano, ajustar antes da Etapa 1.

---

## FASE 1: MVP

### Etapa 1: Banco de dados
**Arquivo:** `supabase/migrations/2026XXXXXXXXXX_add_financeiro.sql`. Seguir o estilo de [20260903120000_add_fases.sql](supabase/migrations/20260903120000_add_fases.sql): `if not exists`, `drop policy if exists` e trigger `update_updated_at()`.

1. **Perfil:** recriar a constraint `profiles_perfil_check` incluindo `'financeiro'`.
2. **Função** `public.pode_acessar_financeiro()`: `security definer`, `stable`, retorna true se o `perfil` de `auth.uid()` em `profiles` for admin, financeiro ou desenvolvedor.
3. **Tabelas:**
   - `fin_categorias`: `id`, `descricao`, `tipo` (check: receita | despesa), `ativo bool default true`, `created_at`.
   - `fin_contas`: `id`, `nome`, `saldo_inicial numeric(12,2) default 0`, `data_saldo_inicial date`, `ativo`, `created_at`.
   - `fin_lancamentos`:
     - `id`, `tipo` (check), `descricao`, `categoria_id` (FK restrict), `conta_id` (FK restrict)
     - `valor numeric(12,2)` (check > 0), `data_vencimento date not null`, `data_pagamento date null`, `forma_pagamento text null`
     - `client_id` (FK `clients`, on delete set null), `fornecedor text null`
     - `grupo_id uuid null`, `parcela int null`, `total_parcelas int null`
     - `observacao text null`, `created_at`, `updated_at` + trigger
     - índices em `data_vencimento`, `client_id` e `grupo_id`
4. **RLS** nas 3 tabelas: select, insert, update e delete com `using/with check (public.pode_acessar_financeiro())`.
5. **View `fin_fluxo_mensal`** (`security_invoker = true`, para respeitar o RLS): por mês, `receitas_previstas`, `receitas_realizadas`, `despesas_previstas`, `despesas_realizadas` e `saldo_acumulado` (soma dos saldos iniciais das contas + realizado + previsto em aberto).
6. **Seed das categorias** (ou as que saírem da Etapa 0):
   - Receitas: Consultoria, Treinamento, Mensalidade monitoramento, Renovação de documentos
   - Despesas: Impressão, Deslocamento, Software, Impostos, Pró-labore, Outros
7. Atualizar [supabase/schema.sql](supabase/schema.sql) e a memória `project_db_schema.md`, que está desatualizada.

**Pronto quando:** a migration rodar no Supabase sem erro, um usuário `viewer` receber 0 linhas e erro no insert em `fin_*`, e `admin` conseguir inserir e ler.

### Etapa 2: Permissões e navegação
1. `utils/permissoes.ts` → `podeAcessarFinanceiro(perfil: string): boolean` (admin, financeiro e desenvolvedor), espelhando a função SQL.
2. Perfil "Financeiro" no dropdown de [tabela-usuarios.tsx](app/(main)/usuarios/_components/tabela-usuarios.tsx) (`PERFIS_GERENCIAVEIS`) e no tipo de [types/entidades-banco/usuario.ts](types/entidades-banco/usuario.ts).
3. [layout/AppMenu.tsx](layout/AppMenu.tsx): nova seção "Financeiro" (Painel, Lançamentos, Categorias, Contas), visível só com `podeAcessarFinanceiro(perfil)`.
4. `app/(main)/financeiro/layout.tsx` (Server Component): `getCurrentUser()` e `redirect("/")` se não tiver permissão.
5. Decidir com o Lucas o que o perfil `financeiro` vê no resto do sistema. Sugestão: o mesmo que `viewer`.

**Pronto quando:** um `viewer` não vê o menu e é redirecionado ao abrir `/financeiro`; um `financeiro` vê o menu.

### Etapa 3: Tipos e utilitários
1. `types/entidades-banco/financeiro/`: `categoriaFinanceira.ts`, `contaFinanceira.ts`, `lancamento.ts` (com relações opcionais: `fin_categorias`, `fin_contas`, `clients`) e `fluxoMensal.ts`.
2. `utils/lancamento-status.ts` → `calcularStatusLancamento(lancamento)` retorna `{ status: "pago" | "vencido" | "a_vencer", label, severity, icon }`. Segue o formato de [utils/document-status.ts](utils/document-status.ts) e é usado com `<Tag>`.

**Pronto quando:** os tipos compilam (`npx tsc --noEmit`).

### Etapa 4: CRUD de Categorias financeiras
- `app/api/financeiro/categorias/route.ts` (GET, POST) e `[id]/route.ts` (PUT, DELETE)
- `services/financeiro/categoria-financeira-service.ts`
- `app/(main)/financeiro/categorias/page.tsx` + `_components/tabela-categorias-financeiras.tsx`
- Campos: descrição, tipo (Dropdown receita/despesa), ativo (InputSwitch). A coluna tipo usa `<Tag>` verde ou vermelha.

**Pronto quando:** criar, editar e excluir funcionam. Excluir uma categoria em uso mostra o erro do FK de forma legível no toast.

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
  - **colunas:** vencimento, descrição, cliente/fornecedor, categoria, valor (verde para receita, vermelho para despesa), status (`Tag` via `calcularStatusLancamento`);
  - **filtros no topo:** tipo (SelectButton), período (Calendar range), status e cliente;
  - **form:** tipo, descrição, categoria (filtrada pelo tipo), conta, valor, vencimento, cliente (Dropdown com filtro, só para receita), fornecedor (texto, só para despesa) e observação;
  - categorias e contas para os dropdowns são buscadas em `abrirNovo()`/`editar()` (regra do AGENTS.md).
- Se o dialog crescer, extrair a lógica para `hooks/useLancamentos.tsx` (padrão de [useDocumentosCliente.tsx](hooks/useDocumentosCliente.tsx)).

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
   - cards (reaproveitar o visual de [summary-cards.tsx](app/(main)/_components/dashboard/summary-cards/summary-cards.tsx));
   - `Chart` combinado: barras de entradas × saídas mais linha de saldo projetado;
   - `DataTable` com os inadimplentes.

**Pronto quando:** os números do painel batem com uma conta manual feita em planilha com cerca de 10 lançamentos mistos.

### Etapa 10: QA da Fase 1 e entrega
- Rodar o roteiro de verificação abaixo, `npm run lint` e `npm run build`.
- Demonstrar para a Hanny com os dados dela (seed da Etapa 0) e colher o feedback antes da Fase 2.

---

## FASE 2: Integração com o domínio (o diferencial)

### Etapa 11: Financeiro no cliente
- No dialog/painel do cliente, uma aba "Financeiro" com os lançamentos (endpoint da Etapa 6 com `client_id`) e um resumo (em aberto, vencido, pago no ano).
- Na lista de clientes, uma `Tag` "Inadimplente" quando houver receita vencida (só para quem tem permissão).

### Etapa 12: Oportunidades de renovação
- Tela `/financeiro/oportunidades`: documentos com `data_validade` nos próximos 90 dias, agrupados por cliente. Reusar `calculateDocumentStatus` de [utils/document-status.ts](utils/document-status.ts).
- Botão "Gerar cobrança de renovação": abre o form de lançamento pré-preenchido (cliente, categoria Renovação, vencimento sugerido).
- O resultado aparece no saldo projetado do painel.

### Etapa 13: Gatilho pelas fases
- Ao concluir uma fase de consultoria ou treinamento no acompanhamento ([useAcompanhamentoFases.tsx](hooks/useAcompanhamentoFases.tsx)), um toast com a ação "Gerar cobrança?" (só para quem tem permissão).

---

## FASE 3: Automação (após validar o uso)
- **Etapa 14:** gateway Asaas (boleto + PIX) com geração de cobrança e webhook `app/api/financeiro/webhooks/asaas/route.ts` para baixa automática.
- **Etapa 15:** lembretes de vencimento ao cliente via n8n (WhatsApp/e-mail).
- **Etapa 16:** exportação Excel para o contador e DRE simplificado por categoria.

---

## Pendências para decidir durante a implementação
- O que o perfil `financeiro` vê fora do módulo (Etapa 2).
- Remover o CRUD órfão `pecas` ([tabelaPecas.tsx](app/(main)/tabelas/_components/tabelaPecas.tsx), `app/api/pecas`): só com confirmação do Lucas.

## Verificação (roteiro final da Fase 1)
1. **Como `viewer`:**
   - sem menu Financeiro;
   - `/financeiro` redireciona;
   - `fetch('/api/financeiro/lancamentos')` retorna lista vazia (o RLS barra).
2. **Como `financeiro`:** cadastrar uma conta com saldo inicial de R$ 5.000, uma receita "3x R$ 1.000", uma mensalidade de "R$ 300 por 12 meses" e uma despesa vencida de R$ 200.
3. **Baixar a 1ª parcela:** o saldo atual vai a R$ 6.000,00 menos as despesas pagas, e o previsto do mês cai.
4. **Conferir o gráfico de 12 meses** contra uma planilha feita à mão.
5. `npm run lint` e `npm run build` sem erros.

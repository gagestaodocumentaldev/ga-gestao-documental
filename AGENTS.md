## Sobre o Projeto

Sistema de gestão documental empresarial focado em **controle de validade de documentos**. Funcionalidades centrais: cadastro de documentos com datas de vencimento, alertas de expiração, categorização por tipo e cliente.

## Princípios de desenvolvimento

- **Clean code obrigatório**: sem duplicação, sem lógica desnecessária, nomes descritivos
- **Simplicidade**: preferir a solução mais simples que resolve o problema; programador deve operar sem dificuldade
- **Não duplicar**: antes de criar qualquer função, componente ou utilitário, verificar se já existe algo equivalente no projeto
- **Utilitários**: a pasta `utils/` contém helpers reutilizáveis (ex: `dateUtil.ts` para formatação de datas). Sempre verificar e usar antes de reescrever lógica equivalente inline
- **Componentes UI**: usar exclusivamente **PrimeReact** para todos os componentes visuais (inputs, botões, tabelas, dialogs, toasts, etc.)
- **Next.js**: usar funcionalidades exclusivas do Next.js 16 sempre que aplicável (Server Components, Server Actions, Route Handlers, revalidatePath, cache, etc.)
- **Sem comentários óbvios**: só comentar o "porquê" quando não for evidente pelo código

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Padrão CRUD

Ao criar qualquer CRUD neste projeto, seguir este padrão obrigatório:

### Estrutura de arquivos
- `app/(main)/<entidade>/page.tsx` — shell mínima, sem fetch
- `app/(main)/<entidade>/_components/tabela-<entidade>.tsx` — componente auto-suficiente
- `app/api/<entidades>/route.ts` — GET + POST
- `app/api/<entidades>/[id]/route.ts` — PUT + DELETE
- `services/<entidade>-service.ts` — funções fetch client-side

### Hook useCrud
Sempre passar `fetchFn` como segundo argumento. O hook gerencia estado da lista, fetch inicial e re-fetch automático após mutações:
```ts
const { items, control, salvar, deletar, ... } = useCrud<Entidade>(entidadeVazia, pesquisarEntidades);
```

### Página — sempre shell mínima
```tsx
"use client";
import TabelaEntidade from "./_components/tabela-entidade";
export default function EntidadePage() {
  return <TabelaEntidade titulo="Entidades" />;
}
```

### Componente de tabela — auto-suficiente
- Não recebe dados via props (só `titulo: string`)
- Busca próprios dados via `useCrud` + `fetchFn`
- Usa `items` do hook como fonte da lista

### Helpers genéricos (usar em CRUD novo)
- **API de cadastro simples:** `rotasColecao`/`rotasItem` (`lib/rotas-crud.ts`) a partir de um `RecursoCrud` (tabela, colunas aceitas do corpo, ordem, mensagens de erro e, para tabela sem policy, o `perfil` que pode acessar). A rota fica em uma linha: `export const { GET, POST } = rotasColecao(RECURSO);`. Exemplo: `lib/financeiro/recursos.ts` + `app/api/financeiro/categorias/`.
- **Service:** `servicoCrud` e `requisitar` (`services/api.ts`): fetch + mensagem de erro da API, sem repetir por entidade.
- **Carregamento da tela numa chamada:** tela que precisa de mais de uma lista (a principal + as dos dropdowns/filtros) ganha um agregador `app/api/<entidade>/dados/route.ts` com `respostaDadosTela({ chave: consulta, ... })` (`lib/dados-tela.ts`), que roda as consultas em paralelo no servidor. Na tela, `useDadosTela(buscarDados, "chavePrincipal", listasVazias)` (`hooks/useDadosTela.ts`) entrega o `carregar` para o `useCrud` e as listas auxiliares. Consultas usadas por mais de uma rota ficam em `lib/consultas/` (não repetir o `select` em cada rota).
- **Campo de formulário:** `CampoForm` (`components/campoForm.tsx`) junta rótulo, `Controller` e erro.
- **Dialog:** importar `Dialog` de `components/dialog.tsx` (nunca de `primereact/dialog`): ele deixa todo dialog fixo, sem arrastar. `ConfirmDialog` recebe `draggable={false}`.
- **Guard de perfil:** `exigirPerfil` (Route Handler, 403) e `exigirPerfilNaPagina` (layout, redirect) em `lib/exigir-perfil.ts`, com as regras de `utils/permissoes.ts`. Obrigatório nas rotas que usam a service role. `bancoDoPerfil(regra)` junta o guard e o cliente da service role.
- Lógica que não cabe no genérico (filtros, séries, baixa) fica em Route Handler próprio; exemplo: `app/api/financeiro/lancamentos/`.

### Referências de implementação existente
- Hook: `hooks/useCrud.tsx`
- Exemplo completo com os helpers: `app/(main)/financeiro/categorias/_components/tabela-categorias-financeiras.tsx`
- Exemplo com hook de tela complexa: `hooks/useLancamentos.tsx` + `app/(main)/financeiro/lancamentos/`
- Exemplo antigo (sem os helpers): `app/(main)/tipodocumento/_components/tabela-tipodocumento.tsx`

## Separação server vs client

- `lib/` → lógica **server-side**: Supabase server client, auth, integrações externas (Google Drive)
- `services/` → funções **client-side** que chamam Route Handlers via `fetch`

Nunca importar `lib/supabase/server` dentro de `services/` nem de componentes client — causa erro de SSR silencioso.

## Estilização e temas

- **PrimeFlex é o padrão** para layout, espaçamento, responsividade e alinhamento. Tailwind **não** está instalado: classes dele (`items-center`, `rounded-lg`, `bg-gray-50`…) não têm efeito.
- Evitar CSS inline e cor fixa em componente: cor fixa não acompanha a troca de tema. Usar as CSS variables do tema (`var(--surface-card)`, `--text-color`, `--primary-color`, `--red-500`…) e as classes do PrimeFlex. Exceções: o login (sempre no visual da marca) e o fundo branco da logo.
- Dois temas, claro e escuro, com a marca da GA (marinho + dourado do site): `ga-light` (padrão) e `ga-dark`.
  - Os SCSS de entrada `styles/themes/ga-<modo>.scss` juntam `_brand/_tokens.scss` (todas as paletas), `_brand/_marca-ga-<claro|escuro>.scss` (escala de ação `$marca-*`, neutra escura `$escuro-*`, destaques) e o corpo comum `_brand/_tema-<claro|escuro>.scss`. O corpo nunca cita uma paleta direto.
  - **Claro:** ação em marinho com texto branco; dourado só como destaque (indicador do menu, `--ga-dourado`). Dourado como texto usa `.texto-destaque` (`--ga-dourado-texto`, tom mais escuro no claro, para passar no contraste).
  - **Escuro:** superfícies em marinho e ação em dourado com texto marinho.
  - Status semânticos (vencido = danger/vermelho, crítico = warning/laranja, a vencer = info/azul, válido = success/verde) ficam longe do dourado e do marinho.
- Os temas não entram no bundle: `npm run temas` compila para `public/themes/<tema>/theme.css` (no `.gitignore`). Roda no início de `dev` e `build`; quem alterar SCSS de tema com o dev rodando executa `npm run temas` de novo.
- A troca usa o `changeTheme` do PrimeReact (`alternarTema` em `layout/context/layoutcontext.tsx`, botão sol/lua da topbar). A escolha fica no cookie `tema_aparencia`, lido no servidor pelo `app/layout.tsx`, para o HTML já sair com o tema certo. Helpers em `utils/temaUtil.ts`.
- Botões em relevo, tags suaves (fundo translúcido + texto no tom da cor) e acabamento dos campos e flutuantes vêm de `_brand/_relevo.scss` e `_brand/_overrides.scss`, que valem para todo o PrimeReact: não estilizar botão ou tag por componente.
- O bundler reescreve o `light-dark()` das classes do PrimeFlex; como o tema fica fora do bundle, os `_root-*.scss` declaram `--lightningcss-light`/`--lightningcss-dark`. Sem elas, bordas e fundos do PrimeFlex quebram.
- Motor SASS do PrimeReact vendorizado em `styles/themes/_engine` (ver `VENDOR.md`): não editar.

## Banco de dados (Drizzle)

- **O schema é declarado em `lib/db/schema/`** (Drizzle): tabelas, colunas, constraints, índices e RLS (`pgPolicy` + `.enableRLS()`). Um arquivo por módulo (`documental.ts`, `financeiro.ts`), reexportados pelo `index.ts`; helpers comuns (`fk`, `politicasCrud`, `dataHora`) em `comum.ts`.
- **As queries continuam no `supabase-js`.** O RLS depende da sessão do usuário (`auth.uid()`); o cliente `drizzle()` conecta como `postgres` e ignoraria o RLS.
- Migrations em `drizzle/`, geradas pelo drizzle-kit (`drizzle.config.ts`, `DATABASE_URL` no pooler em modo sessão, porta 5432).
  - `0000_funcoes`, `0001_base_ga`, `0002_gatilhos` e `0003_dados_iniciais` reproduzem o banco do momento da adoção do Drizzle (estrutura + cadastros de domínio).
  - `0004`–`0006` criam o módulo financeiro (`fin_*`); `0008`–`0009` tiram dele views, policies, função e trigger.
- Checks de lista (`perfil`, `tipo`…) usam `valorEm` e a mesma lista de opções `{ valor, label }` dos dropdowns (`types/entidades-banco/…`, reduzida por `valoresDe`): mudar a lista e rodar `db:generate`.
- View sempre com `.with({ securityInvoker: true })`, para respeitar o RLS de quem consulta.
- **Financeiro sem lógica no banco:** tabelas `fin_*` com RLS ligado e **sem policy** (a sessão não lê nem grava). As rotas acessam por `bancoFinanceiro()` (`lib/financeiro/recursos.ts`: guard `podeAcessarFinanceiro` + service role). Totais do painel em `utils/painel-financeiro.ts` (centavos inteiros, leitura paginada com `todasAsLinhas`); `updated_at` por `comDataAtualizacao`.
- **Mudança de banco:** alterar o schema e rodar `npm run db:generate`. Function, trigger ou dado que o schema não expressa vai em `npm run db:generate -- --custom --name <nome>`. Nunca editar migration já aplicada: o drizzle-kit confere o sha256 do arquivo.
- **Quem aplica em produção é o Lucas** (`npm run db:migrate`). O Claude não roda `db:migrate` nem `db:push` em produção; entrega o arquivo.
- Dados de cliente nunca vão para migration (LGPD). Troca de host ou de conta: `docs/implantacao.md` (`db:baseline`, `db:migrate`, `db:transferir`).
- A criação de usuário (credencial + profile) fica em `lib/usuarios.ts` (`criarUsuario`), usada pela API e pelo `scripts/garantir-admin.ts`.

## Padrões de estado e loading

### Estado inicial `undefined` = carregando
`useCrud` inicia `items` como `undefined`. `TabelaGenerica` usa `value === undefined` para ativar o spinner nativo do DataTable. **Nunca inicializar como `[]`** — quebra o loading state sem erro visível.

### Campos opcionais na tabela
- Valor ausente simples → `<ValorOuTraco valor={...} />` (`components/valorOuTraco.tsx`)
- Valor no tom de uma severidade (ex.: receita/despesa) → classes `.texto-success`, `.texto-danger`… do tema (mesmo tom das tags suaves, com contraste nos dois modos)
- Datas: `hojeISO`, `somarMeses`, `deDataISO`/`paraDataISO` (`utils/dateUtil.ts`); "hoje" é sempre o de Brasília, como nas views do banco
- Data de validade ausente (sem prazo definido) → `<Tag severity="secondary" icon="pi pi-question-circle" value="Indefinida" />`

## Hooks para dialogs complexos

Quando um dialog acumula form + CRUD + uploads + múltiplos estados de loading, extrair toda a lógica para `hooks/use<Entidade>.tsx`. O componente de dialog fica só com JSX consumindo o hook. Referência: `hooks/useDocumentosCliente.tsx`.

## Busca de dados dependentes de contexto

Dados que dependem do item selecionado (ex: tipos disponíveis para um cliente/documento específico) devem ser buscados em `abrirNovo()` / `editar()`, não em `useEffect` no mount — o contexto só existe no momento de abrir o form.

## Regra de negócio: perfil `desenvolvedor`

Usuários com `perfil === "desenvolvedor"` nunca aparecem em listagens, dropdowns ou endpoints de usuários. Sempre filtrar com `.filter(u => u.perfil !== "desenvolvedor")`.

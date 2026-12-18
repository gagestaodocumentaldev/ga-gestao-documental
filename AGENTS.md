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

### Referências de implementação existente
- Hook: `hooks/useCrud.tsx`
- Exemplo completo: `app/(main)/tipodocumento/_components/tabela-tipodocumento.tsx`
- Serviço modelo: `services/tipodocumento-service.ts`
- API modelo: `app/api/tipos-documentos/route.ts` e `app/api/tipos-documentos/[id]/route.ts`

## Separação server vs client

- `lib/` → lógica **server-side**: Supabase server client, auth, integrações externas (Google Drive)
- `services/` → funções **client-side** que chamam Route Handlers via `fetch`

Nunca importar `lib/supabase/server` dentro de `services/` nem de componentes client — causa erro de SSR silencioso.

## Banco de dados (Drizzle)

- **O schema é declarado em `lib/db/schema/`** (Drizzle): tabelas, colunas, constraints, índices e RLS (`pgPolicy` + `.enableRLS()`). Um arquivo por módulo (`documental.ts`, `financeiro.ts`), reexportados pelo `index.ts`; helpers comuns (`fk`, `politicasCrud`, `dataHora`) em `comum.ts`.
- **As queries continuam no `supabase-js`.** O RLS depende da sessão do usuário (`auth.uid()`); o cliente `drizzle()` conecta como `postgres` e ignoraria o RLS.
- Migrations em `drizzle/`, geradas pelo drizzle-kit (`drizzle.config.ts`, `DATABASE_URL` no pooler em modo sessão, porta 5432).
  - `0000_funcoes`, `0001_base_ga`, `0002_gatilhos` e `0003_dados_iniciais` reproduzem o banco do momento da adoção do Drizzle (estrutura + cadastros de domínio).
- **Mudança de banco:** alterar o schema e rodar `npm run db:generate`. Function, trigger ou dado que o schema não expressa vai em `npm run db:generate -- --custom --name <nome>`. Nunca editar migration já aplicada: o drizzle-kit confere o sha256 do arquivo.
- **Quem aplica em produção é o Lucas** (`npm run db:migrate`). O Claude não roda `db:migrate` nem `db:push` em produção; entrega o arquivo.
- Dados de cliente nunca vão para migration (LGPD). Troca de host ou de conta: `docs/implantacao.md` (`db:baseline`, `db:migrate`, `db:transferir`).
- A criação de usuário (credencial + profile) fica em `lib/usuarios.ts` (`criarUsuario`), usada pela API e pelo `scripts/garantir-admin.ts`.

## Padrões de estado e loading

### Estado inicial `undefined` = carregando
`useCrud` inicia `items` como `undefined`. `TabelaGenerica` usa `value === undefined` para ativar o spinner nativo do DataTable. **Nunca inicializar como `[]`** — quebra o loading state sem erro visível.

### Campos opcionais na tabela
- Valor ausente simples → `<span className="text-color-secondary">—</span>`
- Data de validade ausente (sem prazo definido) → `<Tag severity="secondary" icon="pi pi-question-circle" value="Indefinida" />`

## Hooks para dialogs complexos

Quando um dialog acumula form + CRUD + uploads + múltiplos estados de loading, extrair toda a lógica para `hooks/use<Entidade>.tsx`. O componente de dialog fica só com JSX consumindo o hook. Referência: `hooks/useDocumentosCliente.tsx`.

## Busca de dados dependentes de contexto

Dados que dependem do item selecionado (ex: tipos disponíveis para um cliente/documento específico) devem ser buscados em `abrirNovo()` / `editar()`, não em `useEffect` no mount — o contexto só existe no momento de abrir o form.

## Regra de negócio: perfil `desenvolvedor`

Usuários com `perfil === "desenvolvedor"` nunca aparecem em listagens, dropdowns ou endpoints de usuários. Sempre filtrar com `.filter(u => u.perfil !== "desenvolvedor")`.

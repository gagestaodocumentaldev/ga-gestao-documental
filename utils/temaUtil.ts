// Temas gerados em public/themes/<tema>/theme.css por `npm run temas` (GA compilado de
// styles/themes/ga-<modo>.scss; Padrão copiado do lara-light-indigo do PrimeReact) e
// trocados em runtime pelo changeTheme. Tema = tonalidade (paleta) + modo, ex.: "ga-dark".

export const TONALIDADES = ["padrao", "ga"] as const;
export type Tonalidade = (typeof TONALIDADES)[number];

export const MODO_ESCURO = "dark";
export const MODO_CLARO = "light";
export type Modo = typeof MODO_ESCURO | typeof MODO_CLARO;

export type Tema = `${Tonalidade}-${Modo}`;

export const COOKIE_TEMA = "tema_aparencia";
export const ID_LINK_TEMA = "theme-link";

const TONALIDADE_PADRAO: Tonalidade = "padrao";

interface CoresAmostra {
  fundo: string;
  card: string;
  acao: string;
  texto: string;
}

/** Cores fixas das prévias da tela de aparência: mostram um tema que pode não estar ativo. */
export const OPCOES_TONALIDADE: Record<
  Tonalidade,
  { nome: string; amostras: Partial<Record<Modo, CoresAmostra>> }
> = {
  padrao: {
    nome: "Padrão",
    amostras: {
      light: { fundo: "#f9fafb", card: "#ffffff", acao: "#6366f1", texto: "#4b5563" },
    },
  },
  ga: {
    nome: "GA",
    amostras: {
      dark: { fundo: "#111827", card: "#1f2937", acao: "#c9a24a", texto: "#eef1f7" },
      light: { fundo: "#f9fafb", card: "#ffffff", acao: "#1a315c", texto: "#3d4659" },
    },
  },
};

export function modosDaTonalidade(tonalidade: Tonalidade): Modo[] {
  return Object.keys(OPCOES_TONALIDADE[tonalidade].amostras) as Modo[];
}

/** Modo que a tonalidade não oferece (Padrão não tem escuro) cai no primeiro que ela tem. */
export function montarTema(tonalidade: Tonalidade, modo: Modo): Tema {
  const modos = modosDaTonalidade(tonalidade);
  return `${tonalidade}-${modos.includes(modo) ? modo : modos[0]}`;
}

export function tonalidadeDoTema(tema: Tema): Tonalidade {
  return tema.split("-")[0] as Tonalidade;
}

export function modoDoTema(tema: Tema): Modo {
  return tema.split("-")[1] as Modo;
}

export function urlTema(tema: Tema): string {
  return `/themes/${tema}/theme.css`;
}

/** Cookie ausente ou adulterado cai no Padrão claro. */
export function lerTema(valor?: string): Tema {
  const [tonalidade, modo] = valor?.split("-") ?? [];
  return montarTema(
    TONALIDADES.includes(tonalidade as Tonalidade)
      ? (tonalidade as Tonalidade)
      : TONALIDADE_PADRAO,
    modo === MODO_ESCURO ? MODO_ESCURO : MODO_CLARO,
  );
}

export const TEMAS: Tema[] = TONALIDADES.flatMap((tonalidade) =>
  modosDaTonalidade(tonalidade).map((modo) => montarTema(tonalidade, modo)),
);

/** Na tonalidade com um modo só, devolve o próprio tema. */
export function outroModo(tema: Tema): Tema {
  return montarTema(
    tonalidadeDoTema(tema),
    modoDoTema(tema) === MODO_ESCURO ? MODO_CLARO : MODO_ESCURO,
  );
}

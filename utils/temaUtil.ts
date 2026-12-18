// Os temas são compilados de styles/themes/ga-<modo>.scss para public/themes/<tema>/theme.css
// (`npm run temas`) e trocados em runtime pelo changeTheme do PrimeReact.

export const MODO_ESCURO = "dark";
export const MODO_CLARO = "light";
export type Modo = typeof MODO_ESCURO | typeof MODO_CLARO;

export type Tema = `ga-${Modo}`;

export const COOKIE_TEMA = "tema_aparencia";
export const ID_LINK_TEMA = "theme-link";

export function montarTema(modo: Modo): Tema {
  return `ga-${modo}`;
}

export function modoDoTema(tema: Tema): Modo {
  return tema === montarTema(MODO_ESCURO) ? MODO_ESCURO : MODO_CLARO;
}

export function urlTema(tema: Tema): string {
  return `/themes/${tema}/theme.css`;
}

/** Cookie ausente ou adulterado cai no claro, o padrão. */
export function lerTema(valor?: string): Tema {
  return montarTema(valor === montarTema(MODO_ESCURO) ? MODO_ESCURO : MODO_CLARO);
}

export function outroModo(tema: Tema): Tema {
  return montarTema(modoDoTema(tema) === MODO_ESCURO ? MODO_CLARO : MODO_ESCURO);
}

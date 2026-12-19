"use client";
import { LayoutConfig, LayoutContextProps, LayoutState } from "@/types/layout";
import { COOKIE_TEMA, ID_LINK_TEMA, Tema, modoDoTema, outroModo } from "@/utils/temaUtil";
import { PrimeReactContext } from "primereact/api";
import React, { useState, createContext, useContext, useRef, useCallback } from "react";

export const LayoutContext = createContext({} as LayoutContextProps);

const UM_ANO_EM_SEGUNDOS = 60 * 60 * 24 * 365;
// Solta o indicador se a navegação for interrompida ou falhar.
const LIMITE_NAVEGACAO_MS = 15000;

interface LayoutProviderProps {
  tema: Tema;
  children: React.ReactNode;
}

export const LayoutProvider = ({ tema, children }: LayoutProviderProps) => {
  const { changeTheme } = useContext(PrimeReactContext);
  const [navegandoPara, setNavegandoPara] = useState<string | null>(null);
  const limiteNavegacaoRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finalizarNavegacao = useCallback(() => {
    if (limiteNavegacaoRef.current) clearTimeout(limiteNavegacaoRef.current);
    limiteNavegacaoRef.current = null;
    setNavegandoPara(null);
  }, []);

  const iniciarNavegacao = useCallback(
    (rota: string) => {
      finalizarNavegacao();
      setNavegandoPara(rota);
      limiteNavegacaoRef.current = setTimeout(finalizarNavegacao, LIMITE_NAVEGACAO_MS);
    },
    [finalizarNavegacao],
  );

  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig>({
    ripple: false,
    inputStyle: "outlined",
    menuMode: "static",
    colorScheme: modoDoTema(tema),
    theme: tema,
    scale: 14,
  });

  const [layoutState, setLayoutState] = useState<LayoutState>({
    staticMenuDesktopInactive: false,
    overlayMenuActive: false,
    profileSidebarVisible: false,
    aparenciaVisivel: false,
    staticMenuMobileActive: false,
    menuHoverActive: false,
  });

  const onMenuToggle = () => {
    if (isOverlay()) {
      setLayoutState((prevLayoutState) => ({
        ...prevLayoutState,
        overlayMenuActive: !prevLayoutState.overlayMenuActive,
      }));
    }

    if (isDesktop()) {
      setLayoutState((prevLayoutState) => ({
        ...prevLayoutState,
        staticMenuDesktopInactive: !prevLayoutState.staticMenuDesktopInactive,
      }));
    } else {
      setLayoutState((prevLayoutState) => ({
        ...prevLayoutState,
        staticMenuMobileActive: !prevLayoutState.staticMenuMobileActive,
      }));
    }
  };

  const showProfileSidebar = () => {
    setLayoutState((prevLayoutState) => ({
      ...prevLayoutState,
      profileSidebarVisible: !prevLayoutState.profileSidebarVisible,
    }));
  };

  // O estado só muda quando o CSS novo termina de carregar: quem lê as CSS variables
  // (gráficos) reage a ele e precisa encontrar os valores novos.
  const aplicarTema = (novoTema: Tema) => {
    if (novoTema === layoutConfig.theme) return;

    changeTheme?.(layoutConfig.theme, novoTema, ID_LINK_TEMA, () =>
      setLayoutConfig((prevLayoutConfig) => ({
        ...prevLayoutConfig,
        theme: novoTema,
        colorScheme: modoDoTema(novoTema),
      })),
    );
    document.cookie = `${COOKIE_TEMA}=${novoTema}; path=/; max-age=${UM_ANO_EM_SEGUNDOS}; samesite=lax`;
  };

  const alternarTema = () => aplicarTema(outroModo(layoutConfig.theme));

  const isOverlay = () => {
    return layoutConfig.menuMode === "overlay";
  };

  const isDesktop = () => {
    return window.innerWidth > 991;
  };

  const value: LayoutContextProps = {
    layoutConfig,
    setLayoutConfig,
    layoutState,
    setLayoutState,
    onMenuToggle,
    showProfileSidebar,
    aplicarTema,
    alternarTema,
    navegandoPara,
    iniciarNavegacao,
    finalizarNavegacao,
  };

  return (
    <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
  );
};

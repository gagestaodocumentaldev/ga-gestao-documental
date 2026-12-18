"use client";
import { LayoutConfig, LayoutContextProps, LayoutState } from "@/types/layout";
import { COOKIE_TEMA, ID_LINK_TEMA, Tema, modoDoTema, outroModo } from "@/utils/temaUtil";
import { PrimeReactContext } from "primereact/api";
import React, { useState, createContext, useContext } from "react";

export const LayoutContext = createContext({} as LayoutContextProps);

const UM_ANO_EM_SEGUNDOS = 60 * 60 * 24 * 365;

interface LayoutProviderProps {
  tema: Tema;
  children: React.ReactNode;
}

export const LayoutProvider = ({ tema, children }: LayoutProviderProps) => {
  const { changeTheme } = useContext(PrimeReactContext);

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
  const alternarTema = () => {
    const novoTema = outroModo(layoutConfig.theme);
    changeTheme?.(layoutConfig.theme, novoTema, ID_LINK_TEMA, () =>
      setLayoutConfig((prevLayoutConfig) => ({
        ...prevLayoutConfig,
        theme: novoTema,
        colorScheme: modoDoTema(novoTema),
      })),
    );
    document.cookie = `${COOKIE_TEMA}=${novoTema}; path=/; max-age=${UM_ANO_EM_SEGUNDOS}; samesite=lax`;
  };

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
    alternarTema,
  };

  return (
    <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
  );
};

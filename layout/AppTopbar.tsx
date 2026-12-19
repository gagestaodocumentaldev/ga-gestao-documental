import Link from "next/link";
import { classNames } from "primereact/utils";
import { forwardRef, useContext, useImperativeHandle, useRef } from "react";
import { LayoutContext } from "./context/layoutcontext";
import LogoGa from "@/components/logoGa";
import { AppTopbarRef } from "@/types/layout";
import { Menu } from "primereact/menu";
import { logout } from "@/app/(auth)/login/auth/actions";
import { useUser } from "./context/usercontext";
import { MODO_ESCURO, modosDaTonalidade, tonalidadeDoTema } from "@/utils/temaUtil";

const AppTopbar = forwardRef<AppTopbarRef>((props, ref) => {
  const {
    layoutConfig,
    layoutState,
    setLayoutState,
    onMenuToggle,
    showProfileSidebar,
    alternarTema,
  } = useContext(LayoutContext);
  const temModoEscuro = modosDaTonalidade(tonalidadeDoTema(layoutConfig.theme)).length > 1;
  const temaEscuro = layoutConfig.colorScheme === MODO_ESCURO;
  const rotuloTema = temaEscuro ? "Tema claro" : "Tema escuro";
  const menubuttonRef = useRef(null);
  const topbarmenuRef = useRef(null);
  const topbarmenubuttonRef = useRef(null);
  const menuRef = useRef<Menu>(null);
  const { nome, email } = useUser();
  const displayName = nome || email;

  useImperativeHandle(ref, () => ({
    menubutton: menubuttonRef.current,
    topbarmenu: topbarmenuRef.current,
    topbarmenubutton: topbarmenubuttonRef.current,
  }));

  const menuItems = [
    {
      label: "Aparência",
      icon: "pi pi-palette",
      command: () => setLayoutState((prev) => ({ ...prev, aparenciaVisivel: true })),
    },
    { separator: true },
    {
      label: "Sair",
      icon: "pi pi-sign-out",
      command: () => logout(),
    },
  ];

  return (
    <div className="layout-topbar">
      <Link href="/" className="layout-topbar-logo" aria-label="GA Soluções, ir para o início">
        <LogoGa tamanho={38} />
      </Link>

      <button
        ref={menubuttonRef}
        type="button"
        className="p-link layout-menu-button layout-topbar-button"
        onClick={onMenuToggle}
      >
        <i className="pi pi-bars" />
      </button>

      <button
        ref={topbarmenubuttonRef}
        type="button"
        className="p-link layout-topbar-menu-button layout-topbar-button"
        onClick={showProfileSidebar}
      >
        <i className="pi pi-ellipsis-v" />
      </button>

      <Menu ref={menuRef} model={menuItems} popup />
      <div
        ref={topbarmenuRef}
        className={classNames("layout-topbar-menu", {
          "layout-topbar-menu-mobile-active": layoutState.profileSidebarVisible,
        })}
      >
        {temModoEscuro && (
          <button
            type="button"
            className="p-link layout-topbar-button"
            onClick={alternarTema}
            aria-label={`Ativar ${rotuloTema.toLowerCase()}`}
            title={`Ativar ${rotuloTema.toLowerCase()}`}
          >
            <i className={temaEscuro ? "pi pi-sun" : "pi pi-moon"}></i>
            <span>{rotuloTema}</span>
          </button>
        )}
        <button
          type="button"
          className="p-link layout-topbar-button layout-topbar-profile-button"
          onClick={(e) => menuRef.current?.toggle(e)}
        >
          <i className="pi pi-user"></i>
          <span>{displayName}</span>
        </button>
      </div>
    </div>
  );
});

AppTopbar.displayName = "AppTopbar";

export default AppTopbar;

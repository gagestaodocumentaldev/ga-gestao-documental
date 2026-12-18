"use client";

import AppMenuitem from "./AppMenuitem";
import { MenuProvider } from "./context/menucontext";
import { AppMenuItem } from "@/types/layout";
import { useUser } from "@/layout/context/usercontext";
import { ehAdmin, podeAcessarFinanceiro } from "@/utils/permissoes";

const AppMenu = () => {
  const { perfil } = useUser();

  const secoes: (AppMenuItem & { visivel?: boolean })[] = [
    {
      label: "Home",
      items: [{ label: "Dashboard", icon: "pi pi-fw pi-home", to: "/" }],
    },
    {
      label: "Cadastro",
      items: [
        {
          label: "Clientes",
          icon: "pi pi-fw pi-id-card",
          to: "/clientes",
        },
        {
          label: "Categorias",
          icon: "pi pi-fw pi-check-square",
          to: "/categorias",
        },
        {
          label: "Tipos de Documentos",
          icon: "pi pi-fw pi-file",
          to: "/tipodocumento",
        },
        {
          label: "Famílias de Documentos",
          icon: "pi pi-fw pi-sitemap",
          to: "/familias",
        },
        {
          label: "Fases",
          icon: "pi pi-fw pi-list",
          to: "/fases",
        },
      ],
    },
    {
      label: "Operacional",
      items: [
        {
          label: "Acompanhamento de Fases",
          icon: "pi pi-fw pi-chart-line",
          to: "/acompanhamento-fases",
        },
      ],
    },
    {
      label: "Financeiro",
      visivel: podeAcessarFinanceiro(perfil),
      items: [
        { label: "Painel", icon: "pi pi-fw pi-wallet", to: "/financeiro" },
        {
          label: "Lançamentos",
          icon: "pi pi-fw pi-arrow-right-arrow-left",
          to: "/financeiro/lancamentos",
        },
        {
          label: "Categorias Financeiras",
          icon: "pi pi-fw pi-tags",
          to: "/financeiro/categorias",
        },
        { label: "Contas", icon: "pi pi-fw pi-building-columns", to: "/financeiro/contas" },
      ],
    },
    {
      label: "Administrativo",
      visivel: ehAdmin(perfil),
      items: [{ label: "Usuários", icon: "pi pi-fw pi-users", to: "/usuarios" }],
    },
  ];
  const model = secoes.filter(({ visivel = true }) => visivel);

  return (
    <MenuProvider>
      <ul className="layout-menu">
        {model.map((item, i) => {
          return !item?.seperator ? (
            <AppMenuitem item={item} root={true} index={i} key={item.label} />
          ) : (
            <li className="menu-separator"></li>
          );
        })}
      </ul>
    </MenuProvider>
  );
};

export default AppMenu;

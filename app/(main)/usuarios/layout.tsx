import { Metadata } from "next";
import { exigirPerfilNaPagina } from "@/lib/exigir-perfil";
import { ehAdmin } from "@/utils/permissoes";

export const metadata: Metadata = {
  title: "Usuários",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  await exigirPerfilNaPagina(ehAdmin);
  return children;
}

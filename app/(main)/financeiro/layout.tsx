import { Metadata } from "next";
import { exigirPerfilNaPagina } from "@/lib/exigir-perfil";
import { podeAcessarFinanceiro } from "@/utils/permissoes";

export const metadata: Metadata = {
  title: "Financeiro",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  await exigirPerfilNaPagina(podeAcessarFinanceiro);
  return children;
}

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import { ehAdmin } from "@/utils/permissoes";

export const metadata: Metadata = {
  title: "Usuários",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { perfil } = await getCurrentUser();
  if (!ehAdmin(perfil)) redirect("/");

  return <>{children}</>;
}

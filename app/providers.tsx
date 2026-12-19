"use client";
import { LayoutProvider } from "@/layout/context/layoutcontext";
import { Tema } from "@/utils/temaUtil";
import ptBR from "primelocale/pt-BR.json";
import PrimeReact, { PrimeReactProvider, addLocale } from "primereact/api";

addLocale("pt-BR", ptBR["pt-BR"]);
// Global além do provider: alguns componentes (Password) leem o locale global, e ele
// precisa ser o mesmo no servidor e no cliente para a hidratação bater.
PrimeReact.locale = "pt-BR";

interface ProvidersProps {
  tema: Tema;
  children: React.ReactNode;
}

export default function Providers({ tema, children }: ProvidersProps) {
  return (
    <PrimeReactProvider value={{ locale: "pt-BR" }}>
      <LayoutProvider tema={tema}>{children}</LayoutProvider>
    </PrimeReactProvider>
  );
}

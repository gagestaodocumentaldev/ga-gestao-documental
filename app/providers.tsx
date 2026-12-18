"use client";
import { LayoutProvider } from "@/layout/context/layoutcontext";
import { Tema } from "@/utils/temaUtil";
import ptBR from "primelocale/pt-BR.json";
import { PrimeReactProvider, addLocale } from "primereact/api";

addLocale("pt-BR", ptBR["pt-BR"]);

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

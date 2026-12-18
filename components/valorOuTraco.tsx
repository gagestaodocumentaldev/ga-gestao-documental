import { ReactNode } from "react";

/** Mostra o valor ou um traço discreto quando ele está ausente (0 é valor). */
export default function ValorOuTraco({ valor }: { valor?: ReactNode }) {
  if (valor === null || valor === undefined || valor === "") {
    return <span className="text-color-secondary">—</span>;
  }
  return <>{valor}</>;
}

"use client";

import { pesquisarDocumentos } from "@/services/documento-service";

import { useEffect, useMemo, useState } from "react";
import TabelaDashboard from "./_components/dashboard/tabela-dashboard/tabela-dashboard";
import SummaryCards, {
  Summary,
} from "./_components/dashboard/summary-cards/summary-cards";
import { Documento } from "@/types/entidades-banco/documento";
import { StatusType } from "@/types/entidades-banco/documento-status";

const TITULO_POR_STATUS: Partial<Record<StatusType, string>> = {
  expired: "Vencidos",
  critical: "Críticos",
  warning: "A Vencer",
  ok: "Válidos",
};

function contarPorStatus(documentos: Documento[], status: StatusType) {
  return documentos.filter((d) => d.status?.status === status).length;
}

const Dashboard = () => {
  const [documentos, setDocumentos] = useState<Documento[] | undefined>();
  const [activeStatus, setActiveStatus] = useState<StatusType | null>(null);

  useEffect(() => {
    pesquisarDocumentos(undefined, undefined, false, true)
      .then(setDocumentos)
      .catch((err) => console.error(err));
  }, []);

  const summary = useMemo<Summary | undefined>(
    () =>
      documentos && {
        expired: contarPorStatus(documentos, "expired"),
        critical: contarPorStatus(documentos, "critical"),
        warning: contarPorStatus(documentos, "warning"),
        ok: contarPorStatus(documentos, "ok"),
      },
    [documentos],
  );

  const documentosFiltrados = useMemo(() => {
    if (!documentos || !activeStatus) return documentos;
    return documentos.filter((d) => d.status?.status === activeStatus);
  }, [documentos, activeStatus]);

  const titulo = activeStatus
    ? `Documentos: ${TITULO_POR_STATUS[activeStatus]}`
    : "Todos os Documentos";

  return (
    <div>
      <SummaryCards
        summary={summary}
        activeStatus={activeStatus}
        onStatusClick={setActiveStatus}
      />
      <TabelaDashboard documentos={documentosFiltrados} titulo={titulo} />
    </div>
  );
};

export default Dashboard;

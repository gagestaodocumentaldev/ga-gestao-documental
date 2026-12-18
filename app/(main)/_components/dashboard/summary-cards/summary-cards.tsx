"use client";

import CartaoResumo, { SeveridadeCartao } from "@/components/cartaoResumo";
import { StatusType } from "@/types/entidades-banco/documento-status";

export interface Summary {
  expired: number;
  critical: number;
  warning: number;
  ok: number;
}

interface SummaryCardsProps {
  summary: Summary | undefined;
  activeStatus: StatusType | null;
  onStatusClick: (status: StatusType | null) => void;
}

const cards: {
  key: keyof Summary;
  label: string;
  description: string;
  severidade: SeveridadeCartao;
  icon: string;
}[] = [
  {
    key: "expired",
    label: "Vencidos",
    description: "Documentos já expirados",
    severidade: "danger",
    icon: "pi pi-times-circle",
  },
  {
    key: "critical",
    label: "Críticos",
    description: "Vencem em até 30 dias",
    severidade: "warning",
    icon: "pi pi-exclamation-circle",
  },
  {
    key: "warning",
    label: "A vencer",
    description: "Vencem em até 90 dias",
    severidade: "info",
    icon: "pi pi-calendar",
  },
  {
    key: "ok",
    label: "Válidos",
    description: "Dentro do prazo",
    severidade: "success",
    icon: "pi pi-check-circle",
  },
];

export default function SummaryCards({
  summary,
  activeStatus,
  onStatusClick,
}: SummaryCardsProps) {
  return (
    <div className="grid mb-3">
      {cards.map((card) => (
        <div key={card.key} className="col-12 md:col-6 xl:col-3">
          <CartaoResumo
            rotulo={card.label}
            valor={summary?.[card.key]}
            icone={card.icon}
            severidade={card.severidade}
            descricao={card.description}
            ativo={activeStatus === card.key}
            onClick={() => onStatusClick(activeStatus === card.key ? null : card.key)}
          />
        </div>
      ))}
    </div>
  );
}

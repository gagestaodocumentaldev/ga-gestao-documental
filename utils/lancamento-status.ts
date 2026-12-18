import { Lancamento, SituacaoLancamento } from "@/types/entidades-banco/financeiro/lancamento";
import { hojeISO } from "@/utils/dateUtil";

/** Status derivado das datas: o banco não grava status. */
export function calcularStatusLancamento(
  lancamento: Pick<Lancamento, "data_vencimento" | "data_pagamento">,
): SituacaoLancamento {
  if (lancamento.data_pagamento) {
    return { status: "pago", label: "Pago", severity: "success", icon: "pi pi-check-circle" };
  }

  const hoje = hojeISO();
  if (lancamento.data_vencimento < hoje) {
    return { status: "vencido", label: "Vencido", severity: "danger", icon: "pi pi-times-circle" };
  }
  if (lancamento.data_vencimento === hoje) {
    return { status: "a_vencer", label: "Vence hoje", severity: "warning", icon: "pi pi-exclamation-triangle" };
  }
  return { status: "a_vencer", label: "A vencer", severity: "info", icon: "pi pi-clock" };
}

export const STATUS_LANCAMENTO = [
  { valor: "a_vencer", label: "A vencer" },
  { valor: "vencido", label: "Vencido" },
  { valor: "pago", label: "Pago" },
] as const;

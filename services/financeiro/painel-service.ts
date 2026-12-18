import { requisitar } from "@/services/api";
import { PainelFinanceiro } from "@/types/entidades-banco/financeiro/painel";

export const buscarPainelFinanceiro = () =>
  requisitar<PainelFinanceiro>("/api/financeiro/painel", "Erro ao carregar o painel financeiro");

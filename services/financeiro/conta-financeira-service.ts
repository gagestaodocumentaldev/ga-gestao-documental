import { servicoCrud } from "@/services/api";
import { ContaFinanceira } from "@/types/entidades-banco/financeiro/contaFinanceira";

export const {
  pesquisar: pesquisarContasFinanceiras,
  criar: criarContaFinanceira,
  atualizar: atualizarContaFinanceira,
  deletar: deletarContaFinanceira,
} = servicoCrud<ContaFinanceira>("/api/financeiro/contas", "contas", "conta");

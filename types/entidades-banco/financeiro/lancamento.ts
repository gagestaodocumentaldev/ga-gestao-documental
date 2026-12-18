import { Client } from "../client";
import { CategoriaFinanceira } from "./categoriaFinanceira";
import { ContaFinanceira } from "./contaFinanceira";
import { FormaPagamento, TipoLancamento } from "./dominio";

export interface Lancamento {
  id: string;
  tipo: TipoLancamento;
  descricao: string;
  categoria_id: string;
  conta_id: string;
  valor: number;
  data_vencimento: string;
  data_pagamento: string | null;
  forma_pagamento: FormaPagamento | null;
  client_id: string | null;
  fornecedor: string | null;
  grupo_id: string | null;
  parcela: number | null;
  total_parcelas: number | null;
  observacao: string | null;
  created_at?: string;
  updated_at?: string;
  fin_categorias?: Pick<CategoriaFinanceira, "id" | "descricao">;
  fin_contas?: Pick<ContaFinanceira, "id" | "nome">;
  clients?: Pick<Client, "id" | "nome"> | null;
}

export type StatusLancamento = "pago" | "vencido" | "a_vencer";

export interface SituacaoLancamento {
  status: StatusLancamento;
  label: string;
  severity: "success" | "danger" | "warning" | "info";
  icon: string;
}

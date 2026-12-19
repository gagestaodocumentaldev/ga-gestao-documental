export interface ContaFinanceira {
  id: string;
  nome: string;
  saldo_inicial: number;
  data_saldo_inicial: string | null;
  ativo: boolean;
  created_at?: string;
}

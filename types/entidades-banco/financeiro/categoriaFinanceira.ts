import { TipoLancamento } from "./dominio";

export interface CategoriaFinanceira {
  id: string;
  descricao: string;
  tipo: TipoLancamento;
  ativo: boolean;
  created_at?: string;
}

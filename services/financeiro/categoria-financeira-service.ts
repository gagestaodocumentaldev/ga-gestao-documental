import { servicoCrud } from "@/services/api";
import { CategoriaFinanceira } from "@/types/entidades-banco/financeiro/categoriaFinanceira";

export const {
  pesquisar: pesquisarCategoriasFinanceiras,
  criar: criarCategoriaFinanceira,
  atualizar: atualizarCategoriaFinanceira,
  deletar: deletarCategoriaFinanceira,
} = servicoCrud<CategoriaFinanceira>("/api/financeiro/categorias", "categorias", "categoria");

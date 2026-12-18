import { RecursoCrud } from "@/lib/rotas-crud";

export const CATEGORIAS_FINANCEIRAS: RecursoCrud = {
  tabela: "fin_categorias",
  chaveLista: "categorias",
  campos: ["descricao", "tipo", "ativo"],
  ordem: "descricao",
  caminho: "/financeiro/categorias",
  mensagens: {
    unique: "Já existe uma categoria com essa descrição e tipo",
    foreignKey: "Categoria tem lançamentos e não pode ser excluída. Desative-a.",
  },
};

export const CONTAS_FINANCEIRAS: RecursoCrud = {
  tabela: "fin_contas",
  chaveLista: "contas",
  campos: ["nome", "saldo_inicial", "data_saldo_inicial", "ativo"],
  ordem: "nome",
  caminho: "/financeiro/contas",
  mensagens: {
    unique: "Já existe uma conta com esse nome",
    foreignKey: "Conta tem lançamentos e não pode ser excluída. Desative-a.",
  },
};

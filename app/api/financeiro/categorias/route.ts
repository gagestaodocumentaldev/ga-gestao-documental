import { rotasColecao } from "@/lib/rotas-crud";
import { CATEGORIAS_FINANCEIRAS } from "@/lib/financeiro/recursos";

export const { GET, POST } = rotasColecao(CATEGORIAS_FINANCEIRAS);

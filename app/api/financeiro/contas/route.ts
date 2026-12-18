import { rotasColecao } from "@/lib/rotas-crud";
import { CONTAS_FINANCEIRAS } from "@/lib/financeiro/recursos";

export const { GET, POST } = rotasColecao(CONTAS_FINANCEIRAS);

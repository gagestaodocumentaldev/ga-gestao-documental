import { rotasItem } from "@/lib/rotas-crud";
import { CONTAS_FINANCEIRAS } from "@/lib/financeiro/recursos";

export const { PUT, DELETE } = rotasItem(CONTAS_FINANCEIRAS);

import { rotasItem } from "@/lib/rotas-crud";
import { CATEGORIAS_FINANCEIRAS } from "@/lib/financeiro/recursos";

export const { PUT, DELETE } = rotasItem(CATEGORIAS_FINANCEIRAS);

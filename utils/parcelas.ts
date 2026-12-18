import { MAXIMO_REPETICOES, Repeticao } from "@/types/entidades-banco/financeiro/dominio";
import { somarMeses } from "@/utils/dateUtil";

interface Parcela {
  valor: number;
  data_vencimento: string;
  parcela: number | null;
  total_parcelas: number | null;
  sufixo: string;
}

export function quantidadeValida(repeticao: Repeticao, quantidade: number) {
  return (
    repeticao === "avista" ||
    (Number.isInteger(quantidade) && quantidade >= 2 && quantidade <= MAXIMO_REPETICOES)
  );
}

/**
 * Valores e vencimentos de cada lançamento a criar. Parcelado divide o total e põe a
 * sobra dos centavos na 1ª parcela (3x de 1000 = 333,34 + 333,33 + 333,33); mensal repete
 * o valor cheio. Os vencimentos andam mês a mês a partir do primeiro.
 */
export function gerarParcelas(
  valor: number,
  primeiroVencimento: string,
  repeticao: Repeticao,
  quantidade: number,
): Parcela[] {
  if (repeticao === "avista") {
    return [{ valor, data_vencimento: primeiroVencimento, parcela: null, total_parcelas: null, sufixo: "" }];
  }

  const totalCentavos = Math.round(valor * 100);
  const centavosParcela = repeticao === "parcelado" ? Math.floor(totalCentavos / quantidade) : totalCentavos;
  const sobra = repeticao === "parcelado" ? totalCentavos - centavosParcela * quantidade : 0;

  return Array.from({ length: quantidade }, (_, i) => ({
    valor: (centavosParcela + (i === 0 ? sobra : 0)) / 100,
    data_vencimento: somarMeses(primeiroVencimento, i),
    parcela: i + 1,
    total_parcelas: quantidade,
    sufixo: ` (${i + 1}/${quantidade})`,
  }));
}

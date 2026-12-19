"use client";

import { useCallback, useMemo, useState } from "react";
import { confirmDialog } from "primereact/confirmdialog";

import { useCrud } from "@/hooks/useCrud";
import { useDadosTela } from "@/hooks/useDadosTela";
import {
  baixarLancamento,
  deletarLancamento,
  estornarLancamento,
  Pagamento,
  pesquisarDadosLancamentos,
} from "@/services/financeiro/lancamento-service";
import { Repeticao, TipoLancamento } from "@/types/entidades-banco/financeiro/dominio";
import { Lancamento, StatusLancamento } from "@/types/entidades-banco/financeiro/lancamento";
import { hojeISO, paraDataISO } from "@/utils/dateUtil";
import { calcularStatusLancamento } from "@/utils/lancamento-status";

export interface LancamentoForm extends Lancamento {
  repeticao: Repeticao;
  quantidade: number;
}

export interface FiltrosLancamentos {
  tipo: TipoLancamento | null;
  periodo: (Date | null)[] | null;
  status: StatusLancamento | null;
  client_id: string | null;
}

const FILTROS_INICIAIS: FiltrosLancamentos = { tipo: null, periodo: null, status: null, client_id: null };

const novoLancamento = (): LancamentoForm => ({
  id: "",
  tipo: "receita",
  descricao: "",
  categoria_id: "",
  conta_id: "",
  valor: 0,
  data_vencimento: hojeISO(),
  data_pagamento: null,
  forma_pagamento: null,
  client_id: null,
  fornecedor: null,
  grupo_id: null,
  parcela: null,
  total_parcelas: null,
  observacao: null,
  repeticao: "avista",
  quantidade: 2,
});

const LISTAS_VAZIAS = { categorias: [], contas: [], clientes: [] };

const dataOuNulo = (data?: Date | null) => (data ? paraDataISO(data) : null);

export function useLancamentos() {
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS);
  const { tipo, periodo, client_id } = filtros;

  // Uma chamada traz a lista filtrada e as listas dos filtros e do formulário.
  const buscarDados = useCallback(
    () =>
      pesquisarDadosLancamentos({
        tipo,
        client_id,
        de: dataOuNulo(periodo?.[0]),
        ate: dataOuNulo(periodo?.[1]),
      }),
    [tipo, client_id, periodo],
  );
  const { listas, carregar } = useDadosTela(buscarDados, "lancamentos", LISTAS_VAZIAS);
  const { categorias, contas, clientes } = listas;

  const [lancamentoVazio] = useState(novoLancamento);
  const crud = useCrud<LancamentoForm>(lancamentoVazio, carregar as () => Promise<LancamentoForm[]>);
  const { items, recarregar, toast, itemSelecionado } = crud;

  // O status é derivado das datas, então o filtro dele roda aqui e não na API.
  const lancamentos = useMemo(
    () =>
      filtros.status
        ? items?.filter((l) => calcularStatusLancamento(l).status === filtros.status)
        : items,
    [items, filtros.status],
  );

  const executar = async (acao: () => Promise<unknown>, sucesso: string) => {
    try {
      await acao();
      toast.current?.show({ severity: "success", summary: "Sucesso", detail: sucesso, life: 3000 });
      recarregar();
      return true;
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Erro desconhecido";
      toast.current?.show({ severity: "error", summary: "Erro", detail, life: 4000 });
      return false;
    }
  };

  const [emBaixa, setEmBaixa] = useState<Lancamento | null>(null);
  const [baixando, setBaixando] = useState(false);

  const confirmarBaixa = async (pagamento: Pagamento) => {
    if (!emBaixa) return;
    setBaixando(true);
    const ok = await executar(() => baixarLancamento(emBaixa.id, pagamento), "Pagamento registrado");
    setBaixando(false);
    if (ok) setEmBaixa(null);
  };

  const estornar = (lancamento: Lancamento) =>
    confirmDialog({
      header: "Estornar pagamento",
      message: `"${lancamento.descricao}" volta a ficar em aberto. Continuar?`,
      icon: "pi pi-undo",
      acceptLabel: "Estornar",
      rejectLabel: "Cancelar",
      accept: () => executar(() => estornarLancamento(lancamento.id), "Pagamento estornado"),
    });

  // Guardar o id (e não um booleano) faz a opção valer só para o item em que foi marcada.
  const [seguintesDe, setSeguintesDe] = useState<string | null>(null);
  const levarSeguintes = seguintesDe === itemSelecionado.id;

  const excluir = () =>
    crud.deletar({
      deletarFn: (id) => deletarLancamento(id, levarSeguintes),
      mensagem: levarSeguintes ? "Lançamento e parcelas seguintes excluídos" : "Lançamento excluído",
    });

  return {
    ...crud,
    lancamentos,
    filtros,
    alterarFiltros: (parcial: Partial<FiltrosLancamentos>) => setFiltros((f) => ({ ...f, ...parcial })),
    limparFiltros: () => setFiltros(FILTROS_INICIAIS),
    categorias,
    contas,
    clientes,
    emBaixa,
    abrirBaixa: setEmBaixa,
    fecharBaixa: () => setEmBaixa(null),
    baixando,
    confirmarBaixa,
    estornar,
    levarSeguintes,
    marcarLevarSeguintes: (marcado: boolean) => setSeguintesDe(marcado ? itemSelecionado.id : null),
    excluir,
  };
}

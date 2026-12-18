"use client";

import { useState } from "react";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";

import CrudDialog from "@/components/crudDialog";
import { Pagamento } from "@/services/financeiro/lancamento-service";
import { ContaFinanceira } from "@/types/entidades-banco/financeiro/contaFinanceira";
import { FORMAS_PAGAMENTO } from "@/types/entidades-banco/financeiro/dominio";
import { Lancamento } from "@/types/entidades-banco/financeiro/lancamento";
import { deDataISO, hojeISO, paraDataISO } from "@/utils/dateUtil";
import { formatCurrency } from "@/utils/numberUtil";

interface DialogBaixaProps {
  lancamento: Lancamento;
  contas: ContaFinanceira[];
  baixando: boolean;
  onConfirmar: (pagamento: Pagamento) => void;
  onHide: () => void;
}

/** Montar com `key={lancamento.id}`: o estado inicial vem do lançamento. */
export default function DialogBaixa({ lancamento, contas, baixando, onConfirmar, onHide }: DialogBaixaProps) {
  const [pagamento, setPagamento] = useState<Pagamento>({
    data_pagamento: hojeISO(),
    conta_id: lancamento.conta_id,
    forma_pagamento: null,
  });
  const alterar = (parcial: Partial<Pagamento>) => setPagamento((p) => ({ ...p, ...parcial }));
  const acao = lancamento.tipo === "receita" ? "Recebimento" : "Pagamento";

  return (
    <CrudDialog
      visible
      titulo={`Registrar ${acao.toLowerCase()}`}
      onHide={onHide}
      onSalvar={() => onConfirmar(pagamento)}
      salvando={baixando}
    >
      <p className="mt-0 mb-4">
        {lancamento.descricao} · <b>{formatCurrency(lancamento.valor)}</b>
      </p>

      <div className="field mb-3">
        <label htmlFor="data_pagamento" className="block font-bold">
          Data do {acao.toLowerCase()}
        </label>
        <Calendar
          inputId="data_pagamento"
          value={deDataISO(pagamento.data_pagamento)}
          onChange={(e) => e.value && alterar({ data_pagamento: paraDataISO(e.value as Date) })}
          dateFormat="dd/mm/yy"
          showIcon
        />
      </div>

      <div className="field mb-3">
        <label htmlFor="conta_pagamento" className="block font-bold">
          Conta
        </label>
        <Dropdown
          inputId="conta_pagamento"
          value={pagamento.conta_id}
          onChange={(e) => alterar({ conta_id: e.value })}
          options={contas.filter((c) => c.ativo || c.id === pagamento.conta_id)}
          optionLabel="nome"
          optionValue="id"
        />
      </div>

      <div className="field mb-3">
        <label htmlFor="forma_pagamento" className="block font-bold">
          Forma
        </label>
        <Dropdown
          inputId="forma_pagamento"
          value={pagamento.forma_pagamento}
          onChange={(e) => alterar({ forma_pagamento: e.value ?? null })}
          options={[...FORMAS_PAGAMENTO]}
          optionLabel="label"
          optionValue="valor"
          placeholder="Opcional"
          showClear
        />
      </div>
    </CrudDialog>
  );
}

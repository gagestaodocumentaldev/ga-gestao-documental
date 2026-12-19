"use client";

import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { SelectButton } from "primereact/selectbutton";

import { FiltrosLancamentos } from "@/hooks/useLancamentos";
import { DadosLancamentos } from "@/services/financeiro/lancamento-service";
import { TIPOS_LANCAMENTO } from "@/types/entidades-banco/financeiro/dominio";
import { STATUS_LANCAMENTO } from "@/utils/lancamento-status";

interface FiltrosLancamentosProps {
  filtros: FiltrosLancamentos;
  clientes: DadosLancamentos["clientes"];
  onAlterar: (parcial: Partial<FiltrosLancamentos>) => void;
  onLimpar: () => void;
}

export default function FiltrosLancamentosBarra({ filtros, clientes, onAlterar, onLimpar }: FiltrosLancamentosProps) {
  return (
    <div className="flex flex-wrap align-items-center gap-3">
      <SelectButton
        value={filtros.tipo}
        onChange={(e) => onAlterar({ tipo: e.value ?? null })}
        options={[...TIPOS_LANCAMENTO]}
        optionLabel="label"
        optionValue="valor"
        aria-label="Tipo"
      />
      <Calendar
        value={filtros.periodo}
        onChange={(e) => onAlterar({ periodo: (e.value as (Date | null)[] | null) ?? null })}
        selectionMode="range"
        readOnlyInput
        dateFormat="dd/mm/yy"
        placeholder="Período de vencimento"
        showIcon
        showButtonBar
        aria-label="Período de vencimento"
      />
      <Dropdown
        value={filtros.status}
        onChange={(e) => onAlterar({ status: e.value ?? null })}
        options={[...STATUS_LANCAMENTO]}
        optionLabel="label"
        optionValue="valor"
        placeholder="Status"
        showClear
        aria-label="Status"
      />
      <Dropdown
        value={filtros.client_id}
        onChange={(e) => onAlterar({ client_id: e.value ?? null })}
        options={clientes}
        optionLabel="nome"
        optionValue="id"
        placeholder="Cliente"
        filter
        showClear
        aria-label="Cliente"
      />
      <Button label="Limpar" icon="pi pi-filter-slash" text onClick={onLimpar} />
    </div>
  );
}

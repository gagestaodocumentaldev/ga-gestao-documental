"use client";

import { useState, useMemo, ReactNode, CSSProperties } from "react";
import { DataTable, DataTableSelectEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";

export interface ColumnDef<T> {
  field?: string;
  header?: string;
  /** Padrão: ordenável quando há `field`. O `field` deve apontar o valor bruto (data ISO, número), não o texto formatado do `body`. */
  sortable?: boolean;
  body?: (row: T) => ReactNode;
  filterValue?: (row: T) => string;
  exportable?: boolean;
  style?: CSSProperties;
}

interface TabelaGenericaProps<T> {
  value: T[] | undefined;
  titulo: string;
  columns: ColumnDef<T>[];
  toolbarEsquerda?: ReactNode;
  headerActions?: ReactNode;
  /** Linha clicável (usada com onRowSelect). */
  selectionMode?: "single";
  onRowSelect?: (row: T) => void;
}

function getNestedValue(obj: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (acc, key) => (acc as Record<string, unknown> | null | undefined)?.[key],
      obj,
    );
}

export default function TabelaGenerica<T extends object>({
  value,
  titulo,
  columns,
  toolbarEsquerda,
  headerActions,
  selectionMode,
  onRowSelect,
}: TabelaGenericaProps<T>) {
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const filteredValue = useMemo(() => {
    if (value === undefined) return [];
    const search = globalFilterValue.trim().toLowerCase();
    if (!search) return value;

    return value.filter((row) => {
      const parts: string[] = [];
      for (const col of columns) {
        if (col.filterValue) {
          parts.push(col.filterValue(row));
        } else if (col.body) {
          const result = col.body(row);
          if (typeof result === "string" || typeof result === "number") {
            parts.push(String(result));
          }
          // JSX result (e.g. action buttons): ignored in filter
        } else if (col.field) {
          const val = getNestedValue(row, col.field);
          if (val != null) parts.push(String(val));
        }
      }
      return parts.join(" ").toLowerCase().includes(search);
    });
  }, [value, globalFilterValue, columns]);

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGlobalFilterValue(e.target.value.replace(",", "."));
  };

  const header = (
    <div className="flex flex-column md:flex-row md:justify-content-between md:align-items-center gap-3">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      <div className="flex flex-column sm:flex-row md:align-items-center gap-3 w-full md:w-auto">
        {headerActions}
        <IconField iconPosition="left">
          <InputIcon className="pi pi-search" />
          <InputText
            value={globalFilterValue}
            onChange={onGlobalFilterChange}
            placeholder="Busca geral..."
            className="w-full sm:w-auto"
          />
        </IconField>
      </div>
    </div>
  );

  const footer = globalFilterValue.trim()
    ? `Exibindo ${filteredValue.length} de ${value?.length ?? 0} registro(s)`
    : `Total: ${value?.length ?? 0} registro(s)`;

  return (
    <div className="card p-4">
      {toolbarEsquerda && (
        <div className="mb-4 surface-ground p-3 border-round-lg border-1 surface-border">
          {toolbarEsquerda}
        </div>
      )}

      <DataTable
        value={filteredValue}
        loading={value === undefined}
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 25]}
        header={header}
        footer={footer}
        dataKey="id"
        {...(selectionMode && {
          selectionMode,
          cellSelection: false,
          metaKeySelection: false,
          onRowSelect: onRowSelect
            ? (e: DataTableSelectEvent) => onRowSelect(e.data as T)
            : undefined,
        })}
        removableSort
        sortMode="multiple"
        showGridlines
        stripedRows
        responsiveLayout="scroll"
        emptyMessage="Nenhum registro encontrado."
      >
        {columns.map((col, i) => (
          <Column
            key={col.field ?? col.header ?? i}
            field={col.field}
            header={col.header}
            sortable={col.sortable ?? Boolean(col.field)}
            body={col.body}
            exportable={col.exportable}
            style={col.style}
          />
        ))}
      </DataTable>
    </div>
  );
}

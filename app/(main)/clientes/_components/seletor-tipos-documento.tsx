"use client";

import { Checkbox } from "primereact/checkbox";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import { useEffect, useRef, useState } from "react";

import { TipoDocumento } from "@/types/entidades-banco/tipoDocumento";

const SEM_FAMILIA = "sem-familia";

interface Familia {
  chave: string;
  descricao: string;
  tipos: TipoDocumento[];
}

function agruparPorFamilia(tipos: TipoDocumento[]): Familia[] {
  const familias = new Map<string, Familia>();
  for (const tipo of tipos) {
    const chave = tipo.familia_id ?? SEM_FAMILIA;
    if (!familias.has(chave)) {
      familias.set(chave, {
        chave,
        descricao: tipo.familias_documentos?.descricao ?? "Sem família",
        tipos: [],
      });
    }
    familias.get(chave)!.tipos.push(tipo);
  }
  return [...familias.values()].sort(
    (a, b) => Number(a.chave === SEM_FAMILIA) - Number(b.chave === SEM_FAMILIA),
  );
}

/** O Checkbox do PrimeReact não tem estado indeterminado; aplicamos direto no input. */
function CheckboxIndeterminado({
  inputId,
  checked,
  indeterminate,
  onChange,
}: {
  inputId: string;
  checked: boolean;
  indeterminate: boolean;
  onChange: (checked: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <Checkbox
      inputId={inputId}
      inputRef={inputRef}
      checked={checked}
      onChange={(e) => onChange(!!e.checked)}
    />
  );
}

interface SeletorTiposDocumentoProps {
  tiposDocumentos: TipoDocumento[];
  value: string[];
  onChange: (ids: string[]) => void;
}

export default function SeletorTiposDocumento({
  tiposDocumentos,
  value,
  onChange,
}: SeletorTiposDocumentoProps) {
  const [filtro, setFiltro] = useState("");

  const termo = filtro.trim().toLowerCase();
  const familias = agruparPorFamilia(
    tiposDocumentos.filter(
      (t) =>
        t.descricao.toLowerCase().includes(termo) ||
        (t.familias_documentos?.descricao ?? "").toLowerCase().includes(termo),
    ),
  );

  const alternarTipo = (id: string, marcado: boolean) =>
    onChange(marcado ? [...value, id] : value.filter((v) => v !== id));

  const alternarFamilia = (ids: string[], marcado: boolean) =>
    onChange(
      marcado ? [...new Set([...value, ...ids])] : value.filter((v) => !ids.includes(v)),
    );

  return (
    <>
      <div className="flex flex-column md:flex-row md:align-items-end justify-content-between gap-3 mb-3">
        <div>
          <span className="block text-lg font-semibold">Tipos de documentos</span>
          <small className="text-color-secondary">
            {value.length} de {tiposDocumentos.length} selecionados
          </small>
        </div>
        <IconField iconPosition="left" className="md:w-20rem">
          <InputIcon className="pi pi-search" />
          <InputText
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Pesquisar tipo ou família..."
          />
        </IconField>
      </div>

      {tiposDocumentos.length === 0 && (
        <small className="text-color-secondary">Nenhum tipo de documento cadastrado</small>
      )}
      {tiposDocumentos.length > 0 && familias.length === 0 && (
        <small className="text-color-secondary">
          Nenhum tipo encontrado para &quot;{filtro}&quot;
        </small>
      )}

      <div className="flex flex-column gap-3">
        {familias.map(({ chave, descricao, tipos }) => {
          const ids = tipos.map((t) => t.id);
          const qtdSelecionados = ids.filter((id) => value.includes(id)).length;
          const completa = qtdSelecionados === ids.length;
          const idGrupo = `familia-${chave}`;

          return (
            <section key={chave} className="border-1 surface-border border-round-lg">
              <div className="flex align-items-center justify-content-between gap-2 px-3 py-2 surface-100 border-bottom-1 surface-border border-round-top-lg">
                <div className="flex align-items-center gap-2">
                  <CheckboxIndeterminado
                    inputId={idGrupo}
                    checked={completa}
                    indeterminate={qtdSelecionados > 0 && !completa}
                    onChange={(marcado) => alternarFamilia(ids, marcado)}
                  />
                  <label htmlFor={idGrupo} className="cursor-pointer">
                    <span className="text-sm text-color-secondary">Selecionar todos</span>{" "}
                    <span className="font-semibold">{descricao}</span>
                  </label>
                </div>
                <Tag
                  value={`${qtdSelecionados}/${ids.length}`}
                  severity={completa ? "success" : "secondary"}
                  rounded
                />
              </div>

              <div className="grid m-0 p-2">
                {tipos.map((tipo) => {
                  const idTipo = `cliente-tipo-${tipo.id}`;
                  return (
                    <div key={tipo.id} className="col-12 md:col-6 xl:col-4">
                      <div className="flex align-items-start gap-2">
                        <Checkbox
                          inputId={idTipo}
                          checked={value.includes(tipo.id)}
                          onChange={(e) => alternarTipo(tipo.id, !!e.checked)}
                        />
                        <label htmlFor={idTipo} className="cursor-pointer text-sm line-height-3">
                          {tipo.descricao}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

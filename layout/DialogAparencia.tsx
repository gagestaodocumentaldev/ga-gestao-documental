"use client";

import { useContext } from "react";
import { Dialog } from "primereact/dialog";
import { SelectButton } from "primereact/selectbutton";
import { classNames } from "primereact/utils";
import { LayoutContext } from "./context/layoutcontext";
import {
  MODO_CLARO,
  MODO_ESCURO,
  Modo,
  OPCOES_TONALIDADE,
  TONALIDADES,
  Tonalidade,
  modoDoTema,
  modosDaTonalidade,
  montarTema,
  tonalidadeDoTema,
} from "@/utils/temaUtil";

const OPCOES_MODO: { label: string; value: Modo; icon: string }[] = [
  { label: "Claro", value: MODO_CLARO, icon: "pi pi-sun" },
  { label: "Escuro", value: MODO_ESCURO, icon: "pi pi-moon" },
];

const ROTULO_MODO: Record<Modo, string> = { dark: "Escuro", light: "Claro" };

// Cores fixas de propósito: a prévia mostra o tema que será aplicado, não o atual.
function PreviaTema({ tonalidade, modo }: { tonalidade: Tonalidade; modo: Modo }) {
  const cores = OPCOES_TONALIDADE[tonalidade].amostras[modo];
  if (!cores) return null;
  const { fundo, card, acao, texto } = cores;

  return (
    <div className="flex-1 min-w-0">
      <div
        className="border-round-lg p-2 flex flex-column gap-1"
        style={{ backgroundColor: fundo, boxShadow: `inset 0 0 0 1px ${texto}1f` }}
        aria-hidden="true"
      >
        <div className="border-round p-2 flex flex-column gap-1" style={{ backgroundColor: card }}>
          <span className="block border-round w-8" style={{ height: 4, backgroundColor: texto, opacity: 0.8 }} />
          <span className="block border-round w-6" style={{ height: 4, backgroundColor: texto, opacity: 0.35 }} />
          <span className="block border-round w-5 mt-1" style={{ height: 10, backgroundColor: acao }} />
        </div>
      </div>
      <small className="block text-center text-color-secondary mt-1">{ROTULO_MODO[modo]}</small>
    </div>
  );
}

export default function DialogAparencia() {
  const { layoutConfig, layoutState, setLayoutState, aplicarTema } = useContext(LayoutContext);
  const tonalidadeAtual = tonalidadeDoTema(layoutConfig.theme);
  const modoAtual = modoDoTema(layoutConfig.theme);
  const modosDisponiveis = modosDaTonalidade(tonalidadeAtual);

  const fechar = () => setLayoutState((prev) => ({ ...prev, aparenciaVisivel: false }));

  return (
    <Dialog
      visible={layoutState.aparenciaVisivel}
      onHide={fechar}
      header="Aparência"
      modal
      dismissableMask
      blockScroll
      className="w-full"
      style={{ maxWidth: "34rem" }}
      breakpoints={{ "640px": "95vw" }}
    >
      <div className="flex flex-column gap-4">
        <section>
          <h3 id="rotulo-tonalidade" className="text-base font-semibold m-0 mb-1">
            Tonalidade
          </h3>
          <p className="text-sm text-color-secondary m-0 mb-3">Paleta de cores do sistema.</p>
          <div
            role="radiogroup"
            aria-labelledby="rotulo-tonalidade"
            className="flex flex-column sm:flex-row gap-3"
          >
            {TONALIDADES.map((tonalidade) => {
              const selecionada = tonalidade === tonalidadeAtual;
              return (
                <button
                  key={tonalidade}
                  type="button"
                  role="radio"
                  aria-checked={selecionada}
                  onClick={() => aplicarTema(montarTema(tonalidade, modoAtual))}
                  className={classNames(
                    "flex-1 flex flex-column gap-3 p-3 border-2 border-round-xl surface-card text-left cursor-pointer transition-colors transition-duration-150",
                    selecionada ? "border-primary" : "surface-border hover:border-primary",
                  )}
                >
                  <span className="flex align-items-center justify-content-between gap-2">
                    <span className="font-semibold text-color">
                      {OPCOES_TONALIDADE[tonalidade].nome}
                    </span>
                    <span
                      aria-hidden="true"
                      className={classNames(
                        "flex align-items-center justify-content-center border-circle border-2 flex-shrink-0",
                        selecionada ? "bg-primary border-primary" : "surface-border",
                      )}
                      style={{ width: "1.25rem", height: "1.25rem" }}
                    >
                      {selecionada && <i className="pi pi-check" style={{ fontSize: "0.7rem" }} />}
                    </span>
                  </span>
                  <span className="flex gap-2">
                    {modosDaTonalidade(tonalidade).map((modo) => (
                      <PreviaTema key={modo} tonalidade={tonalidade} modo={modo} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h3 id="rotulo-modo" className="text-base font-semibold m-0 mb-3">
            Modo
          </h3>
          <SelectButton
            aria-labelledby="rotulo-modo"
            value={modoAtual}
            options={OPCOES_MODO}
            optionDisabled={(opcao: (typeof OPCOES_MODO)[number]) =>
              !modosDisponiveis.includes(opcao.value)
            }
            allowEmpty={false}
            onChange={(e) => aplicarTema(montarTema(tonalidadeAtual, e.value as Modo))}
            itemTemplate={(opcao: (typeof OPCOES_MODO)[number]) => (
              <span className="flex align-items-center gap-2">
                <i className={opcao.icon} />
                {opcao.label}
              </span>
            )}
          />
          {modosDisponiveis.length === 1 && (
            <small className="block text-color-secondary mt-2">
              A tonalidade {OPCOES_TONALIDADE[tonalidadeAtual].nome} só tem o modo{" "}
              {ROTULO_MODO[modosDisponiveis[0]].toLowerCase()}.
            </small>
          )}
        </section>
      </div>
    </Dialog>
  );
}

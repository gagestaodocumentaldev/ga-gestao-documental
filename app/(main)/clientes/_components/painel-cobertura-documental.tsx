"use client";

import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Toast } from "primereact/toast";
import { useRef, useState } from "react";

import { Documento } from "@/types/entidades-banco/documento";
import { TipoDocumento } from "@/types/entidades-banco/tipoDocumento";

interface Props {
  documentos: Documento[];
  tiposDisponiveis: TipoDocumento[];
  /** Abre o cadastro de documento já com o tipo faltante escolhido. */
  onAdicionar: (tipoId: string) => void;
}

const LIMIT = 12;

export default function PainelCoberturaDocumental({
  documentos,
  tiposDisponiveis,
  onAdicionar,
}: Props) {
  const [expandido, setExpandido] = useState(false);
  const toast = useRef<Toast>(null);

  function generatePlainText() {
    const hoje = new Date().toLocaleDateString("pt-BR");
    const isPop = (descricao: string) => descricao.toLowerCase().startsWith("pop");
    const POP_LABEL = "POP (Procedimento Operacional Padrão)";

    const presentDescricoes = tiposPreenchidos
      .filter((t) => !isPop(t.descricao))
      .map((t) => t.descricao);
    const missingDescricoes = tiposDisponiveis
      .filter((t) => !isPop(t.descricao))
      .map((t) => t.descricao);

    const temPopPreenchido = tiposPreenchidos.some((t) => isPop(t.descricao));
    const temPopFaltando = tiposDisponiveis.some((t) => isPop(t.descricao));

    if (temPopPreenchido) {
      presentDescricoes.push(POP_LABEL);
    } else if (temPopFaltando) {
      missingDescricoes.push(POP_LABEL);
    }

    const present = presentDescricoes.map((d) => `- ${d}`).join("\n") || "- Nenhum";
    const missing = missingDescricoes.map((d) => `- ${d}`).join("\n") || "- Nenhum";
    return `Assunto: Documentos necessários — ${hoje}\n\nPreenchidos:\n${present}\n\nFaltando:\n${missing}`;
  }

  async function copyAsPlain() {
    const text = generatePlainText();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toast.current?.show({
        severity: "success",
        summary: "Copiado!",
        detail: "Texto copiado para a área de transferência",
        life: 3000,
      });
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Erro ao copiar texto",
        life: 3000,
      });
    }
  }

  const tiposPreenchidos = [
    ...new Map(
      documentos.flatMap((d) => (d.tipo ? [[d.tipo.id, d.tipo] as const] : [])),
    ).values(),
  ];
  const totalExigidos = tiposPreenchidos.length + tiposDisponiveis.length;
  const percentual = totalExigidos ? Math.round((tiposPreenchidos.length / totalExigidos) * 100) : 0;
  const faltandoVisiveis = expandido ? tiposDisponiveis : tiposDisponiveis.slice(0, LIMIT);
  const totalOculto = Math.max(0, tiposDisponiveis.length - LIMIT);

  return (
    <section className="border-1 surface-border border-round-lg p-3 mb-4">
      <Toast ref={toast} />
      <div className="flex flex-column md:flex-row md:align-items-center justify-content-between gap-3">
        <div className="flex-1">
          <div className="flex align-items-baseline gap-2 mb-2">
            <span className="text-lg font-semibold">Cobertura documental</span>
            <span className="text-sm text-color-secondary">
              {tiposPreenchidos.length} de {totalExigidos} tipos com documento
            </span>
          </div>
          <ProgressBar value={percentual} showValue={false} style={{ height: "6px" }} />
        </div>
        <Button
          icon="pi pi-copy"
          label="Copiar pendências"
          size="small"
          outlined
          severity="secondary"
          type="button"
          onClick={copyAsPlain}
        />
      </div>

      {tiposDisponiveis.length === 0 ? (
        <p className="texto-success text-sm mt-3 mb-0">
          <i className="pi pi-check-circle mr-2" />
          Todos os tipos exigidos têm documento cadastrado.
        </p>
      ) : (
        <div className="mt-3">
          <span className="block text-sm font-semibold mb-2">
            Faltando ({tiposDisponiveis.length}) · clique para cadastrar
          </span>
          <div className="flex flex-wrap gap-2">
            {faltandoVisiveis.map((t) => (
              <Button
                key={t.id}
                label={t.descricao}
                icon="pi pi-plus"
                size="small"
                outlined
                severity="secondary"
                type="button"
                onClick={() => onAdicionar(t.id)}
              />
            ))}
            {totalOculto > 0 && (
              <Button
                label={expandido ? "Ver menos" : `+${totalOculto} tipos`}
                icon={expandido ? "pi pi-chevron-up" : "pi pi-chevron-down"}
                iconPos="right"
                size="small"
                link
                type="button"
                onClick={() => setExpandido((p) => !p)}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

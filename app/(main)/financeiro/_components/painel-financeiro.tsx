"use client";

import { useEffect, useRef, useState } from "react";
import { Chart } from "primereact/chart";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Skeleton } from "primereact/skeleton";
import { Toast } from "primereact/toast";

import CartaoResumo from "@/components/cartaoResumo";
import { useTemaGraficos } from "@/hooks/useTemaGraficos";
import { buscarPainelFinanceiro } from "@/services/financeiro/painel-service";
import { Inadimplente, PainelFinanceiro as Painel, PontoFluxo } from "@/types/entidades-banco/financeiro/painel";
import { deDataISO, formatDate } from "@/utils/dateUtil";
import { formatCurrency } from "@/utils/numberUtil";

const ALTURA_GRAFICO = "22rem";

const rotuloMes = (mes: string) =>
  deDataISO(mes)!.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". de ", "/");

function GraficoFluxo({ serie }: { serie: PontoFluxo[] }) {
  const tema = useTemaGraficos();
  if (!tema) return <Skeleton height={ALTURA_GRAFICO} />;

  const data = {
    labels: serie.map((p) => rotuloMes(p.mes)),
    datasets: [
      {
        type: "line" as const,
        label: "Saldo projetado",
        data: serie.map((p) => p.saldo),
        borderColor: tema.destaque,
        backgroundColor: tema.destaque,
        // Monotônica: a curva não passa abaixo/acima dos pontos entre meses iguais.
        cubicInterpolationMode: "monotone" as const,
        pointRadius: 3,
      },
      {
        type: "bar" as const,
        label: "Entradas",
        data: serie.map((p) => p.entradas),
        backgroundColor: tema.sucesso,
        borderRadius: 4,
      },
      {
        type: "bar" as const,
        label: "Saídas",
        data: serie.map((p) => p.saidas),
        backgroundColor: tema.perigo,
        borderRadius: 4,
      },
    ],
  };

  const { opcoesBase } = tema;
  const options = {
    ...opcoesBase,
    plugins: {
      ...opcoesBase.plugins,
      tooltip: {
        ...opcoesBase.plugins?.tooltip,
        callbacks: {
          label: (ctx: { dataset: { label?: string }; parsed: { y: number } }) =>
            `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
        },
      },
    },
    scales: {
      ...opcoesBase.scales,
      y: {
        ...opcoesBase.scales?.y,
        ticks: {
          ...opcoesBase.scales?.y?.ticks,
          callback: (valor: string | number) => formatCurrency(valor, { maximumFractionDigits: 0, minimumFractionDigits: 0 }),
        },
      },
    },
  };

  return <Chart type="bar" data={data} options={options} style={{ height: ALTURA_GRAFICO }} />;
}

function TabelaInadimplentes({ inadimplentes }: { inadimplentes?: Inadimplente[] }) {
  return (
    <DataTable
      value={inadimplentes}
      loading={inadimplentes === undefined}
      dataKey="client_id"
      size="small"
      emptyMessage="Nenhuma receita vencida em aberto."
    >
      <Column
        header="Cliente"
        body={(i: Inadimplente) => (
          <div className="flex flex-column gap-1">
            <span>{i.nome}</span>
            <small className="text-color-secondary">
              {i.quantidade} {i.quantidade === 1 ? "lançamento" : "lançamentos"} · desde{" "}
              {formatDate(i.vencimento_mais_antigo)}
            </small>
          </div>
        )}
      />
      <Column
        header="Total"
        align="right"
        body={(i: Inadimplente) => (
          <span className="font-semibold white-space-nowrap texto-danger">{formatCurrency(i.total)}</span>
        )}
      />
    </DataTable>
  );
}

export default function PainelFinanceiro() {
  const [painel, setPainel] = useState<Painel>();
  const toast = useRef<Toast>(null);

  useEffect(() => {
    buscarPainelFinanceiro()
      .then(setPainel)
      .catch((err: Error) =>
        toast.current?.show({ severity: "error", summary: "Erro", detail: err.message, life: 4000 }),
      );
  }, []);

  const resumo = painel?.resumo;
  const valor = (n?: number) => (n === undefined ? undefined : formatCurrency(n));

  return (
    <>
      <Toast ref={toast} />

      <div className="grid">
        <div className="col-12 md:col-6 xl:col-3">
          <CartaoResumo
            rotulo="Saldo atual"
            valor={valor(resumo?.saldo_atual)}
            icone="pi pi-wallet"
            descricao="Saldo inicial das contas + o que já foi pago e recebido"
          />
        </div>
        <div className="col-12 md:col-6 xl:col-3">
          <CartaoResumo
            rotulo="A receber no mês"
            valor={valor(resumo?.a_receber_mes)}
            icone="pi pi-arrow-down-left"
            severidade="success"
            descricao="Receitas em aberto que vencem este mês"
          />
        </div>
        <div className="col-12 md:col-6 xl:col-3">
          <CartaoResumo
            rotulo="A pagar no mês"
            valor={valor(resumo?.a_pagar_mes)}
            icone="pi pi-arrow-up-right"
            severidade="warning"
            descricao="Despesas em aberto que vencem este mês"
          />
        </div>
        <div className="col-12 md:col-6 xl:col-3">
          <CartaoResumo
            rotulo="Vencido a receber"
            valor={valor(resumo?.vencido_a_receber)}
            icone="pi pi-exclamation-circle"
            severidade="danger"
            descricao="Receitas com vencimento passado e não recebidas"
          />
        </div>

        <div className="col-12 xl:col-8">
          <div className="card h-full mb-0">
            <h2 className="text-xl font-bold mt-0">Fluxo de caixa</h2>
            <p className="text-color-secondary mt-0">
              Entradas e saídas pelo vencimento; a linha é o saldo projetado no fim de cada mês.
            </p>
            {painel ? <GraficoFluxo serie={painel.serie} /> : <Skeleton height={ALTURA_GRAFICO} />}
          </div>
        </div>

        <div className="col-12 xl:col-4">
          <div className="card h-full mb-0">
            <h2 className="text-xl font-bold mt-0">Maiores inadimplentes</h2>
            <TabelaInadimplentes inadimplentes={painel?.inadimplentes} />
          </div>
        </div>
      </div>
    </>
  );
}

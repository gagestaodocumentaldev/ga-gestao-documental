"use client";

import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";

import ConfirmarExclusaoDialog from "@/components/confirmarExclusaoDialog";
import CrudDialog from "@/components/crudDialog";
import TabelaGenerica from "@/components/tabelaGenerica";
import ValorOuTraco from "@/components/valorOuTraco";
import { LancamentoForm, useLancamentos } from "@/hooks/useLancamentos";
import { atualizarLancamento, criarLancamento } from "@/services/financeiro/lancamento-service";
import { Lancamento } from "@/types/entidades-banco/financeiro/lancamento";
import { formatDate } from "@/utils/dateUtil";
import { calcularStatusLancamento } from "@/utils/lancamento-status";
import { formatCurrency } from "@/utils/numberUtil";
import DialogBaixa from "./dialog-baixa";
import FiltrosLancamentosBarra from "./filtros-lancamentos";
import FormLancamento from "./form-lancamento";

function ColunaStatus({ lancamento }: { lancamento: Lancamento }) {
  const { label, severity, icon, status } = calcularStatusLancamento(lancamento);
  const valor = status === "pago" ? `Pago em ${formatDate(lancamento.data_pagamento)}` : label;
  return <Tag severity={severity} icon={icon} value={valor} />;
}

function ColunaValor({ lancamento }: { lancamento: Lancamento }) {
  const receita = lancamento.tipo === "receita";
  return (
    <span className={`font-semibold white-space-nowrap ${receita ? "texto-success" : "texto-danger"}`}>
      {receita ? "+ " : "− "}
      {formatCurrency(lancamento.valor)}
    </span>
  );
}

export default function TabelaLancamentos({ titulo }: { titulo: string }) {
  const {
    lancamentos,
    filtros,
    alterarFiltros,
    limparFiltros,
    categorias,
    contas,
    clientes,
    control,
    setValue,
    handleSubmit,
    itemSelecionado,
    salvando,
    deletando,
    dialogAberto,
    dialogDeletar,
    setDialogDeletar,
    toast,
    abrirNovo,
    fechar,
    colunaAcoes,
    salvar,
    emBaixa,
    abrirBaixa,
    fecharBaixa,
    baixando,
    confirmarBaixa,
    estornar,
    levarSeguintes,
    marcarLevarSeguintes,
    excluir,
  } = useLancamentos();

  const colunaAcoesLancamento = (lancamento: LancamentoForm) => (
    <div className="flex gap-2">
      {lancamento.data_pagamento ? (
        <Button
          icon="pi pi-undo"
          rounded
          severity="secondary"
          tooltip="Estornar"
          tooltipOptions={{ position: "top" }}
          aria-label="Estornar"
          onClick={() => estornar(lancamento)}
        />
      ) : (
        <Button
          icon="pi pi-check"
          rounded
          severity="info"
          tooltip={lancamento.tipo === "receita" ? "Registrar recebimento" : "Registrar pagamento"}
          tooltipOptions={{ position: "top" }}
          aria-label="Baixar"
          onClick={() => abrirBaixa(lancamento)}
        />
      )}
      {colunaAcoes(lancamento)}
    </div>
  );

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog draggable={false} />

      <TabelaGenerica
        value={lancamentos}
        titulo={titulo}
        toolbarEsquerda={
          <FiltrosLancamentosBarra
            filtros={filtros}
            clientes={clientes}
            onAlterar={alterarFiltros}
            onLimpar={limparFiltros}
          />
        }
        headerActions={<Button label="Novo" icon="pi pi-plus" severity="success" onClick={abrirNovo} />}
        columns={[
          {
            field: "data_vencimento",
            header: "Vencimento",
            sortable: true,
            body: (row: LancamentoForm) => formatDate(row.data_vencimento),
          },
          { field: "descricao", header: "Descrição", sortable: true },
          {
            header: "Cliente / Fornecedor",
            filterValue: (row: LancamentoForm) => row.clients?.nome ?? row.fornecedor ?? "",
            body: (row: LancamentoForm) => <ValorOuTraco valor={row.clients?.nome ?? row.fornecedor} />,
          },
          { field: "fin_categorias.descricao", header: "Categoria", sortable: true },
          {
            field: "valor",
            header: "Valor",
            sortable: true,
            body: (row: LancamentoForm) => <ColunaValor lancamento={row} />,
          },
          {
            header: "Status",
            filterValue: (row: LancamentoForm) => calcularStatusLancamento(row).label,
            body: (row: LancamentoForm) => <ColunaStatus lancamento={row} />,
          },
          {
            header: "Ações",
            body: colunaAcoesLancamento,
            exportable: false,
            style: { minWidth: "14rem" },
          },
        ]}
      />

      <CrudDialog
        visible={dialogAberto}
        titulo="Lançamento"
        largura="min(48rem, 95vw)"
        onHide={fechar}
        salvando={salvando}
        onSalvar={handleSubmit((data) =>
          salvar(data, {
            criarFn: criarLancamento,
            atualizarFn: atualizarLancamento,
            mensagens: { criado: "Lançamento Criado", atualizado: "Lançamento Atualizado" },
          }),
        )}
      >
        <FormLancamento
          control={control}
          setValue={setValue}
          categorias={categorias}
          contas={contas}
          clientes={clientes}
        />
      </CrudDialog>

      {emBaixa && (
        <DialogBaixa
          key={emBaixa.id}
          lancamento={emBaixa}
          contas={contas}
          baixando={baixando}
          onConfirmar={confirmarBaixa}
          onHide={fecharBaixa}
        />
      )}

      <ConfirmarExclusaoDialog
        visible={dialogDeletar}
        onHide={() => setDialogDeletar(false)}
        deletando={deletando}
        onConfirmar={excluir}
        descricao={
          <div className="flex flex-column gap-3">
            <span>
              Tem certeza que deseja excluir <b>{itemSelecionado.descricao}</b>?
            </span>
            {itemSelecionado.grupo_id && (
              <div className="flex align-items-center gap-2">
                <Checkbox
                  inputId="levar_seguintes"
                  checked={levarSeguintes}
                  onChange={(e) => marcarLevarSeguintes(!!e.checked)}
                />
                <label htmlFor="levar_seguintes">Excluir também as parcelas seguintes em aberto</label>
              </div>
            )}
          </div>
        }
      />
    </>
  );
}

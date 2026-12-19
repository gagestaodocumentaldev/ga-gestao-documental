"use client";

import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { InputNumber } from "primereact/inputnumber";
import { InputSwitch } from "primereact/inputswitch";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

import CampoForm from "@/components/campoForm";
import ConfirmarExclusaoDialog from "@/components/confirmarExclusaoDialog";
import CrudDialog from "@/components/crudDialog";
import TabelaGenerica from "@/components/tabelaGenerica";
import ValorOuTraco from "@/components/valorOuTraco";
import { useCrud } from "@/hooks/useCrud";
import {
  atualizarContaFinanceira,
  criarContaFinanceira,
  deletarContaFinanceira,
  pesquisarContasFinanceiras,
} from "@/services/financeiro/conta-financeira-service";
import { ContaFinanceira } from "@/types/entidades-banco/financeiro/contaFinanceira";
import { deDataISO, formatDate, paraDataISO } from "@/utils/dateUtil";
import { formatCurrency } from "@/utils/numberUtil";
import { TagAtivo } from "../../_components/tags";

const contaVazia: ContaFinanceira = {
  id: "",
  nome: "",
  saldo_inicial: 0,
  data_saldo_inicial: null,
  ativo: true,
};

export default function TabelaContas({ titulo }: { titulo: string }) {
  const {
    items,
    control,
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
    deletar,
  } = useCrud<ContaFinanceira>(contaVazia, pesquisarContasFinanceiras);

  return (
    <>
      <Toast ref={toast} />

      <TabelaGenerica
        value={items}
        titulo={titulo}
        headerActions={<Button label="Nova" icon="pi pi-plus" severity="success" onClick={abrirNovo} />}
        columns={[
          { field: "nome", header: "Nome", sortable: true },
          {
            field: "saldo_inicial",
            header: "Saldo inicial",
            sortable: true,
            body: (row: ContaFinanceira) => formatCurrency(row.saldo_inicial),
          },
          {
            field: "data_saldo_inicial",
            header: "Data do saldo",
            sortable: true,
            body: (row: ContaFinanceira) => <ValorOuTraco valor={formatDate(row.data_saldo_inicial)} />,
          },
          {
            field: "ativo",
            header: "Situação",
            sortable: true,
            filterValue: (row: ContaFinanceira) => (row.ativo ? "ativo" : "inativo"),
            body: (row: ContaFinanceira) => <TagAtivo ativo={row.ativo} />,
          },
          { header: "Ações", body: colunaAcoes, exportable: false, style: { minWidth: "12rem" } },
        ]}
      />

      <CrudDialog
        visible={dialogAberto}
        titulo="Conta"
        onHide={fechar}
        salvando={salvando}
        onSalvar={handleSubmit((data) =>
          salvar(data, {
            criarFn: criarContaFinanceira,
            atualizarFn: atualizarContaFinanceira,
            mensagens: { criado: "Conta Criada", atualizado: "Conta Atualizada" },
          }),
        )}
      >
        <CampoForm name="nome" label="Nome" control={control} rules={{ required: "Nome é obrigatório" }}>
          {(field, invalido) => (
            <InputText
              id={field.name}
              {...field}
              autoFocus
              placeholder="Ex.: Banco do Brasil, Caixa físico"
              className={invalido}
            />
          )}
        </CampoForm>

        <div className="formgrid grid">
          <CampoForm name="saldo_inicial" label="Saldo inicial" control={control} className="col-12 md:col-6">
            {(field) => (
              <InputNumber
                inputId={field.name}
                value={field.value}
                onValueChange={(e) => field.onChange(e.value ?? 0)}
                mode="currency"
                currency="BRL"
                locale="pt-BR"
              />
            )}
          </CampoForm>

          <CampoForm name="data_saldo_inicial" label="Data do saldo" control={control} className="col-12 md:col-6">
            {(field) => (
              <Calendar
                inputId={field.name}
                value={deDataISO(field.value)}
                onChange={(e) => field.onChange(e.value ? paraDataISO(e.value as Date) : null)}
                dateFormat="dd/mm/yy"
                showIcon
                showButtonBar
              />
            )}
          </CampoForm>
        </div>

        <CampoForm name="ativo" label="Ativa" control={control}>
          {(field) => (
            <InputSwitch inputId={field.name} checked={field.value} onChange={(e) => field.onChange(e.value)} />
          )}
        </CampoForm>
      </CrudDialog>

      <ConfirmarExclusaoDialog
        visible={dialogDeletar}
        onHide={() => setDialogDeletar(false)}
        deletando={deletando}
        onConfirmar={() => deletar({ deletarFn: deletarContaFinanceira, mensagem: "Conta Excluída" })}
        descricao={
          <span>
            Tem certeza que deseja excluir a conta <b>{itemSelecionado.nome}</b>?
          </span>
        }
      />
    </>
  );
}

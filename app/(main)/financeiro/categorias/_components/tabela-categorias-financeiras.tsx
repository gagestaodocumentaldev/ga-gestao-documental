"use client";

import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputSwitch } from "primereact/inputswitch";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

import CampoForm from "@/components/campoForm";
import ConfirmarExclusaoDialog from "@/components/confirmarExclusaoDialog";
import CrudDialog from "@/components/crudDialog";
import TabelaGenerica from "@/components/tabelaGenerica";
import { useCrud } from "@/hooks/useCrud";
import {
  atualizarCategoriaFinanceira,
  criarCategoriaFinanceira,
  deletarCategoriaFinanceira,
  pesquisarCategoriasFinanceiras,
} from "@/services/financeiro/categoria-financeira-service";
import { CategoriaFinanceira } from "@/types/entidades-banco/financeiro/categoriaFinanceira";
import { TIPOS_LANCAMENTO } from "@/types/entidades-banco/financeiro/dominio";
import { TagAtivo, TagTipoLancamento } from "../../_components/tags";

const categoriaVazia: CategoriaFinanceira = {
  id: "",
  descricao: "",
  tipo: "receita",
  ativo: true,
};

export default function TabelaCategoriasFinanceiras({ titulo }: { titulo: string }) {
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
  } = useCrud<CategoriaFinanceira>(categoriaVazia, pesquisarCategoriasFinanceiras);

  return (
    <>
      <Toast ref={toast} />

      <TabelaGenerica
        value={items}
        titulo={titulo}
        headerActions={<Button label="Nova" icon="pi pi-plus" severity="success" onClick={abrirNovo} />}
        columns={[
          { field: "descricao", header: "Descrição", sortable: true },
          {
            field: "tipo",
            header: "Tipo",
            sortable: true,
            filterValue: (row: CategoriaFinanceira) => row.tipo,
            body: (row: CategoriaFinanceira) => <TagTipoLancamento tipo={row.tipo} />,
          },
          {
            field: "ativo",
            header: "Situação",
            sortable: true,
            filterValue: (row: CategoriaFinanceira) => (row.ativo ? "ativo" : "inativo"),
            body: (row: CategoriaFinanceira) => <TagAtivo ativo={row.ativo} />,
          },
          { header: "Ações", body: colunaAcoes, exportable: false, style: { minWidth: "12rem" } },
        ]}
      />

      <CrudDialog
        visible={dialogAberto}
        titulo="Categoria Financeira"
        onHide={fechar}
        salvando={salvando}
        onSalvar={handleSubmit((data) =>
          salvar(data, {
            criarFn: criarCategoriaFinanceira,
            atualizarFn: atualizarCategoriaFinanceira,
            mensagens: { criado: "Categoria Criada", atualizado: "Categoria Atualizada" },
          }),
        )}
      >
        <CampoForm
          name="descricao"
          label="Descrição"
          control={control}
          rules={{ required: "Descrição é obrigatória" }}
        >
          {(field, invalido) => <InputText id={field.name} {...field} autoFocus className={invalido} />}
        </CampoForm>

        <CampoForm name="tipo" label="Tipo" control={control}>
          {(field) => (
            <Dropdown
              id={field.name}
              value={field.value}
              onChange={(e) => field.onChange(e.value)}
              options={[...TIPOS_LANCAMENTO]}
              optionLabel="label"
              optionValue="valor"
            />
          )}
        </CampoForm>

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
        onConfirmar={() => deletar({ deletarFn: deletarCategoriaFinanceira, mensagem: "Categoria Excluída" })}
        descricao={
          <span>
            Tem certeza que deseja excluir a categoria <b>{itemSelecionado.descricao}</b>?
          </span>
        }
      />
    </>
  );
}

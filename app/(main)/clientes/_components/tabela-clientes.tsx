"use client";

import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputMask } from "primereact/inputmask";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useState } from "react";
import { Controller } from "react-hook-form";

import { formatDate } from "@/utils/dateUtil";
import { cpfCnpjCompleto, formatarCpfCnpj } from "@/utils/cpfCnpjUtil";
import CampoForm from "@/components/campoForm";
import {
  atualizarCliente,
  ClienteForm,
  criarCliente,
  deletarCliente as deletarClienteService,
  pesquisarDadosClientes,
} from "@/services/cliente-service";
import { useDadosTela } from "@/hooks/useDadosTela";
import { Client } from "@/types/entidades-banco/client";
import ConfirmarExclusaoDialog from "../../../../components/confirmarExclusaoDialog";
import CrudDialog from "../../../../components/crudDialog";
import TabelaGenerica from "../../../../components/tabelaGenerica";
import { useCrud } from "../../../../hooks/useCrud";
import DialogDocumentosCliente from "./dialog-documentos-cliente";
import SeletorTiposDocumento from "./seletor-tipos-documento";
import ValorOuTraco from "@/components/valorOuTraco";

interface TabelaClientesProps {
  titulo: string;
}

const clienteVazio: ClienteForm = {
  id: "",
  nome: "",
  cpf_cnpj: "",
  telefone: "",
  categoria_id: "",
  tiposDocumentosIds: [],
};

const LISTAS_VAZIAS = { categorias: [], tiposDocumentos: [] };

export default function TabelaClientes({ titulo }: TabelaClientesProps) {
  const { listas, carregar } = useDadosTela(pesquisarDadosClientes, "clientes", LISTAS_VAZIAS);
  const { categorias, tiposDocumentos } = listas;
  const [clienteParaDocumentos, setClienteParaDocumentos] =
    useState<Client | null>(null);
  const [dialogDocumentosVisivel, setDialogDocumentosVisivel] = useState(false);

  const {
    items: clientes,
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
  } = useCrud<ClienteForm>(clienteVazio, carregar, {
    acoesExtras: (row) => (
      <Button
        icon="pi pi-folder-open"
        rounded
        severity="info"
        tooltip="Documentos"
        onClick={() => {
          setClienteParaDocumentos(row as unknown as Client);
          setDialogDocumentosVisivel(true);
        }}
      />
    ),
  });

  return (
    <>
      <Toast ref={toast} />

      <TabelaGenerica
        value={clientes}
        titulo={titulo}
        headerActions={
          <Button
            label="Novo"
            icon="pi pi-plus"
            severity="success"
            onClick={abrirNovo}
          />
        }
        columns={[
          { field: "nome", header: "Nome", sortable: true },
          {
            header: "Categoria",
            sortable: false,
            body: (row: ClienteForm) => (
              <ValorOuTraco valor={row.categoria?.descricao} />
            ),
          },
          {
            header: "Documentos",
            sortable: false,
            body: (row: ClienteForm) =>
              `${row.documentos_count ?? 0}/${row.tipos_count ?? 0}`,
          },
          { field: "cpf_cnpj", header: "CPF/CNPJ", sortable: true },
          { field: "telefone", header: "Telefone", sortable: false },
          {
            header: "Cadastrado em",
            sortable: true,
            body: (row: ClienteForm) => formatDate(row.created_at) || "—",
          },
          {
            header: "Ações",
            body: colunaAcoes,
            exportable: false,
            style: { minWidth: "12rem" },
          },
        ]}
      />

      <CrudDialog
        visible={dialogAberto}
        titulo="Detalhes do Cliente"
        onHide={fechar}
        onSalvar={handleSubmit((data) =>
          salvar(data, {
            criarFn: criarCliente,
            atualizarFn: atualizarCliente,
            mensagens: {
              criado: "Cliente Criado",
              atualizado: "Cliente Atualizado",
            },
          }),
        )}
        salvando={salvando}
        largura="min(75rem, 95vw)"
      >
        <span className="block text-lg font-semibold mb-3">Dados do cliente</span>
        <div className="formgrid grid">
          <CampoForm
            name="nome"
            control={control}
            label="Nome"
            rules={{ required: "Nome é obrigatório" }}
            className="col-12 lg:col-6"
          >
            {(field, classeInvalido) => (
              <InputText id="nome" {...field} autoFocus className={classeInvalido} />
            )}
          </CampoForm>

          <CampoForm
            name="cpf_cnpj"
            control={control}
            label="CPF/CNPJ"
            rules={{
              required: "CPF ou CNPJ é obrigatório",
              validate: (valor) => cpfCnpjCompleto(valor) || "CPF ou CNPJ incompleto",
            }}
            className="col-12 md:col-6 lg:col-3"
          >
            {(field, classeInvalido) => (
              <InputText
                id="cpf_cnpj"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(formatarCpfCnpj(e.target.value))}
                onBlur={field.onBlur}
                inputMode="numeric"
                placeholder="CPF ou CNPJ"
                className={classeInvalido}
              />
            )}
          </CampoForm>

          <CampoForm
            name="telefone"
            control={control}
            label="Telefone"
            className="col-12 md:col-6 lg:col-3"
          >
            {(field) => (
              <InputMask
                id="telefone"
                mask="(99) 99999-9999"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.value)}
              />
            )}
          </CampoForm>

          <CampoForm
            name="categoria_id"
            control={control}
            label="Categoria"
            className="col-12 lg:col-6"
          >
            {(field) => (
              <Dropdown
                id="categoria_id"
                value={field.value}
                onChange={(e) => field.onChange(e.value)}
                options={categorias}
                optionLabel="descricao"
                optionValue="id"
                placeholder="Selecione uma categoria"
                filter
              />
            )}
          </CampoForm>
        </div>

        <div className="border-top-1 surface-border pt-4 mt-2">
          <Controller
            name="tiposDocumentosIds"
            control={control}
            defaultValue={[]}
            render={({ field }) => (
              <SeletorTiposDocumento
                tiposDocumentos={tiposDocumentos}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      </CrudDialog>

      <ConfirmarExclusaoDialog
        visible={dialogDeletar}
        onHide={() => setDialogDeletar(false)}
        onConfirmar={() =>
          deletar({
            deletarFn: deletarClienteService,
            mensagem: "Cliente Excluído",
          })
        }
        deletando={deletando}
        descricao={
          <span>
            Tem certeza que deseja excluir o cliente{" "}
            <b>{itemSelecionado.nome}</b>?
            {(itemSelecionado.documentos_count ?? 0) > 0 && (
              <span className="p-error block mt-4">
                Este cliente possui <b>{itemSelecionado.documentos_count}</b>{" "}
                documento(s) cadastrado(s) que também serão excluídos
                permanentemente.
              </span>
            )}
          </span>
        }
      />

      {clienteParaDocumentos && (
        <DialogDocumentosCliente
          key={clienteParaDocumentos.id}
          clienteId={clienteParaDocumentos.id}
          nomeCliente={clienteParaDocumentos.nome}
          visible={dialogDocumentosVisivel}
          onHide={() => setDialogDocumentosVisivel(false)}
        />
      )}
    </>
  );
}

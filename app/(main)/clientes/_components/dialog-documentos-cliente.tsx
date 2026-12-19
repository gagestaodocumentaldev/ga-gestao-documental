"use client";

import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import Dialog from "@/components/dialog";
import { Dropdown } from "primereact/dropdown";
import { FileUpload, FileUploadSelectEvent } from "primereact/fileupload";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressBar } from "primereact/progressbar";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { ControllerRenderProps } from "react-hook-form";

import CampoForm from "@/components/campoForm";
import { DocumentoForm, useDocumentosCliente } from "@/hooks/useDocumentosCliente";
import { Documento } from "@/types/entidades-banco/documento";
import { deDataISO, formatDate, paraDataISO } from "@/utils/dateUtil";
import ConfirmarExclusaoDialog from "../../../../components/confirmarExclusaoDialog";
import CrudDialog from "../../../../components/crudDialog";
import TabelaGenerica from "../../../../components/tabelaGenerica";
import { statusBodyTemplate } from "../../_components/dashboard/tabela-dashboard/document-status-template";
import PainelCoberturaDocumental from "./painel-cobertura-documental";
import ValorOuTraco from "@/components/valorOuTraco";

interface Props {
  clienteId: string;
  nomeCliente: string;
  visible: boolean;
  onHide: () => void;
}

function CalendarioISO({
  id,
  field,
  classeInvalido,
}: {
  id: string;
  field: ControllerRenderProps<DocumentoForm>;
  classeInvalido: string;
}) {
  return (
    <Calendar
      inputId={id}
      value={deDataISO(field.value)}
      onChange={(e) => field.onChange(e.value ? paraDataISO(e.value as Date) : "")}
      dateFormat="dd/mm/yy"
      mask="99/99/9999"
      showIcon
      className={classeInvalido}
    />
  );
}

export default function DialogDocumentosCliente({
  clienteId,
  nomeCliente,
  visible,
  onHide,
}: Props) {
  const {
    toast,
    fileUploadRef,
    documentos,
    tipos,
    tiposDisponiveis,
    dialogFormAberto,
    dialogDeletar,
    setDialogDeletar,
    documentoSelecionado,
    salvando,
    deletando,
    removendoArquivo,
    uploadando,
    loadingTipos,
    setPendingFile,
    arquivoAtual,
    editando,
    control,
    handleSubmit,
    observacoes,
    setObservacoes,
    salvandoObservacoes,
    salvarObservacoes,
    houveMudancaObservacoes,
    abrirNovo,
    editar,
    fecharForm,
    confirmarDeletar,
    removerArquivo,
    onSalvar,
    onDeletar,
  } = useDocumentosCliente(clienteId);

  const colunaAcoes = (doc: Documento) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        rounded
        severity="success"
        onClick={() => editar(doc)}
      />
      <Button
        icon="pi pi-trash"
        rounded
        severity="warning"
        onClick={() => confirmarDeletar(doc)}
      />
    </div>
  );

  const colunaArquivo = (doc: Documento) => {
    if (!doc.file_url) return <ValorOuTraco />;
    return (
      <a
        href={doc.file_url}
        target="_blank"
        rel="noopener noreferrer"
        title={doc.file_name}
        className="inline-flex align-items-center gap-2 max-w-12rem text-primary"
      >
        <i className="pi pi-file" />
        <span className="white-space-nowrap overflow-hidden text-overflow-ellipsis">
          {doc.file_name}
        </span>
      </a>
    );
  };

  return (
    <>
      <Toast ref={toast} />

      <Dialog
        visible={visible}
        style={{ width: "min(80rem, 95vw)" }}
        breakpoints={{ "768px": "95vw" }}
        header={
          <div>
            <small className="block text-sm font-normal text-color-secondary">
              Documentos do cliente
            </small>
            {nomeCliente}
          </div>
        }
        modal
        blockScroll
        onHide={onHide}
      >
        <PainelCoberturaDocumental
          documentos={documentos ?? []}
          tiposDisponiveis={tiposDisponiveis}
          onAdicionar={abrirNovo}
        />

        <TabelaGenerica
          value={documentos}
          titulo="Documentos"
          headerActions={
            <Button
              label="Novo documento"
              icon="pi pi-plus"
              severity="success"
              onClick={() => abrirNovo()}
            />
          }
          columns={[
            {
              field: "tipo.descricao",
              header: "Tipo",
              body: (row: Documento) => <ValorOuTraco valor={row.tipo?.descricao} />,
              filterValue: (row: Documento) => row.tipo?.descricao ?? "",
            },
            {
              field: "numero",
              header: "Número",
              body: (row: Documento) => <ValorOuTraco valor={row.numero} />,
              filterValue: (row: Documento) => row.numero ?? "",
            },
            {
              field: "data_emissao",
              header: "Emissão",
              body: (row: Documento) => <ValorOuTraco valor={formatDate(row.data_emissao)} />,
            },
            {
              field: "data_validade",
              header: "Validade",
              body: (row: Documento) =>
                row.data_validade ? (
                  formatDate(row.data_validade)
                ) : (
                  <Tag severity="secondary" icon="pi pi-question-circle" value="Indefinida" />
                ),
            },
            {
              field: "status.statusLabel",
              header: "Status",
              body: statusBodyTemplate,
              filterValue: (row: Documento) => row.status?.statusLabel ?? "",
            },
            {
              field: "file_name",
              header: "Arquivo",
              body: colunaArquivo,
            },
            {
              header: "Ações",
              body: colunaAcoes,
              exportable: false,
              style: { minWidth: "8rem" },
            },
          ]}
        />

        <section className="border-top-1 surface-border pt-4 mt-4">
          <div className="flex align-items-center justify-content-between gap-3 mb-2">
            <label htmlFor="observacoes" className="text-lg font-semibold">
              Observações
            </label>
            <div className="flex align-items-center gap-3">
              <span className="text-color-secondary text-sm">{observacoes.length}/5000</span>
              <Button
                label="Salvar observações"
                icon="pi pi-check"
                size="small"
                loading={salvandoObservacoes}
                disabled={!houveMudancaObservacoes}
                onClick={salvarObservacoes}
              />
            </div>
          </div>
          <InputTextarea
            id="observacoes"
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            rows={3}
            maxLength={5000}
            autoResize
            placeholder="Anotações internas sobre este cliente"
            className="w-full"
          />
        </section>
      </Dialog>

      <CrudDialog
        visible={dialogFormAberto}
        titulo={editando ? "Editar documento" : "Novo documento"}
        onHide={fecharForm}
        onSalvar={handleSubmit(onSalvar)}
        salvando={salvando}
        largura="min(40rem, 95vw)"
      >
        <div className="formgrid grid">
          <CampoForm
            name="tipo"
            control={control}
            label="Tipo do documento"
            rules={{ required: "Tipo é obrigatório" }}
            className="col-12"
          >
            {(field, classeInvalido) => (
              <Dropdown
                id="tipo"
                value={field.value}
                onChange={(e) => field.onChange(e.value)}
                options={tipos}
                optionLabel="descricao"
                optionValue="id"
                placeholder="Selecione um tipo"
                filter
                loading={loadingTipos}
                disabled={loadingTipos}
                className={classeInvalido}
              />
            )}
          </CampoForm>

          <CampoForm name="numero" control={control} label="Número" className="col-12">
            {(field) => <InputText id="numero" {...field} placeholder="Opcional" />}
          </CampoForm>

          <CampoForm
            name="data_emissao"
            control={control}
            label="Data de emissão"
            className="col-12 md:col-6"
          >
            {(field, classeInvalido) => (
              <CalendarioISO id="data_emissao" field={field} classeInvalido={classeInvalido} />
            )}
          </CampoForm>

          <CampoForm
            name="data_validade"
            control={control}
            label="Data de validade"
            rules={{
              validate: (validade, { data_emissao }) =>
                !validade ||
                !data_emissao ||
                validade >= data_emissao ||
                "Validade anterior à emissão",
            }}
            className="col-12 md:col-6"
          >
            {(field, classeInvalido) => (
              <CalendarioISO id="data_validade" field={field} classeInvalido={classeInvalido} />
            )}
          </CampoForm>
          <small className="col-12 -mt-2 mb-3 text-color-secondary">
            Deixe a validade em branco quando o documento não vence.
          </small>

          <div className="field col-12">
            <label className="block font-bold">Arquivo</label>
            {arquivoAtual ? (
              <div className="flex align-items-center gap-2 border-1 surface-border border-round-lg px-3 py-2">
                <i className="pi pi-paperclip text-color-secondary" />
                <a
                  href={arquivoAtual.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary flex-1 white-space-nowrap overflow-hidden text-overflow-ellipsis"
                  title={arquivoAtual.nome}
                >
                  {arquivoAtual.nome}
                </a>
                <Button
                  label="Remover"
                  icon="pi pi-trash"
                  text
                  severity="danger"
                  size="small"
                  type="button"
                  className="w-auto"
                  loading={removendoArquivo}
                  onClick={removerArquivo}
                />
              </div>
            ) : (
              <>
                <FileUpload
                  ref={fileUploadRef}
                  mode="advanced"
                  multiple={false}
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  maxFileSize={30 * 1024 * 1024}
                  auto={false}
                  chooseLabel="Selecionar arquivo"
                  cancelLabel="Cancelar"
                  uploadOptions={{ className: "hidden" }}
                  onSelect={(e: FileUploadSelectEvent) => setPendingFile(e.files[0])}
                  onClear={() => setPendingFile(null)}
                  onRemove={() => setPendingFile(null)}
                  emptyTemplate={
                    <p className="m-0 text-color-secondary text-sm">
                      Arraste um arquivo ou clique para selecionar · PDF, Word ou imagem, até 30 MB
                    </p>
                  }
                />
                {uploadando && (
                  <ProgressBar mode="indeterminate" className="mt-2" style={{ height: "4px" }} />
                )}
              </>
            )}
          </div>
        </div>
      </CrudDialog>

      <ConfirmarExclusaoDialog
        visible={dialogDeletar}
        onHide={() => setDialogDeletar(false)}
        onConfirmar={onDeletar}
        deletando={deletando}
        descricao={
          <span>
            Tem certeza que deseja excluir o documento{" "}
            <b>{documentoSelecionado?.numero}</b>?
          </span>
        }
      />
    </>
  );
}

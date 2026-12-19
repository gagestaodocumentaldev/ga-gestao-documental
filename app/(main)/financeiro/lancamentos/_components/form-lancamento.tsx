"use client";

import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { SelectButton } from "primereact/selectbutton";
import { Control, UseFormSetValue, useWatch } from "react-hook-form";

import CampoForm from "@/components/campoForm";
import { LancamentoForm } from "@/hooks/useLancamentos";
import { DadosLancamentos } from "@/services/financeiro/lancamento-service";
import { CategoriaFinanceira } from "@/types/entidades-banco/financeiro/categoriaFinanceira";
import { ContaFinanceira } from "@/types/entidades-banco/financeiro/contaFinanceira";
import { MAXIMO_REPETICOES, REPETICOES, TIPOS_LANCAMENTO } from "@/types/entidades-banco/financeiro/dominio";
import { deDataISO, formatDate, paraDataISO } from "@/utils/dateUtil";
import { formatCurrency } from "@/utils/numberUtil";
import { gerarParcelas, quantidadeValida } from "@/utils/parcelas";

interface FormLancamentoProps {
  control: Control<LancamentoForm>;
  setValue: UseFormSetValue<LancamentoForm>;
  categorias: CategoriaFinanceira[];
  contas: ContaFinanceira[];
  clientes: DadosLancamentos["clientes"];
}

const obrigatorio = (campo: string) => ({ required: `${campo} é obrigatório` });

/** Inativos somem das opções, menos o que o lançamento em edição já usa. */
const opcoesAtivas = <T extends { id: string; ativo: boolean }>(itens: T[], atual: string) =>
  itens.filter((i) => i.ativo || i.id === atual);

function PreviaParcelas({ control }: { control: Control<LancamentoForm> }) {
  const [valor, vencimento, repeticao, quantidade] = useWatch({
    control,
    name: ["valor", "data_vencimento", "repeticao", "quantidade"],
  });
  if (repeticao === "avista" || !valor || !vencimento || !quantidadeValida(repeticao, quantidade)) {
    return null;
  }

  const parcelas = gerarParcelas(valor, vencimento, repeticao, quantidade);
  const ultima = parcelas[parcelas.length - 1];
  const valores = [...new Set(parcelas.map((p) => formatCurrency(p.valor)))].join(" / ");
  return (
    <small className="text-color-secondary">
      {quantidade} lançamentos de {valores}, de {formatDate(vencimento)} a {formatDate(ultima.data_vencimento)}.
    </small>
  );
}

export default function FormLancamento({ control, setValue, categorias, contas, clientes }: FormLancamentoProps) {
  const [id, tipo, categoriaId, contaId, repeticao] = useWatch({
    control,
    name: ["id", "tipo", "categoria_id", "conta_id", "repeticao"],
  });
  const ehNovo = !id;
  const categoriasDoTipo = opcoesAtivas(categorias, categoriaId).filter((c) => c.tipo === tipo);

  return (
    <div className="formgrid grid">
      <CampoForm name="tipo" label="Tipo" control={control} className="col-12">
        {(field) => (
          <SelectButton
            id={field.name}
            value={field.value}
            onChange={(e) => {
              if (!e.value) return;
              field.onChange(e.value);
              setValue("categoria_id", "");
            }}
            options={[...TIPOS_LANCAMENTO]}
            optionLabel="label"
            optionValue="valor"
          />
        )}
      </CampoForm>

      <CampoForm name="descricao" label="Descrição" control={control} rules={obrigatorio("Descrição")} className="col-12">
        {(field, invalido) => <InputText id={field.name} {...field} autoFocus className={invalido} />}
      </CampoForm>

      <CampoForm
        name="categoria_id"
        label="Categoria"
        control={control}
        rules={{ required: "Categoria é obrigatória" }}
        className="col-12 md:col-6"
      >
        {(field, invalido) => (
          <Dropdown
            inputId={field.name}
            value={field.value}
            onChange={(e) => field.onChange(e.value)}
            options={categoriasDoTipo}
            optionLabel="descricao"
            optionValue="id"
            placeholder="Selecione"
            emptyMessage="Nenhuma categoria ativa deste tipo"
            className={invalido}
          />
        )}
      </CampoForm>

      <CampoForm
        name="conta_id"
        label="Conta"
        control={control}
        rules={{ required: "Conta é obrigatória" }}
        className="col-12 md:col-6"
      >
        {(field, invalido) => (
          <Dropdown
            inputId={field.name}
            value={field.value}
            onChange={(e) => field.onChange(e.value)}
            options={opcoesAtivas(contas, contaId)}
            optionLabel="nome"
            optionValue="id"
            placeholder="Selecione"
            emptyMessage="Cadastre uma conta em Financeiro > Contas"
            className={invalido}
          />
        )}
      </CampoForm>

      <CampoForm
        name="valor"
        label={ehNovo && repeticao === "parcelado" ? "Valor total" : "Valor"}
        control={control}
        rules={{ min: { value: 0.01, message: "Informe um valor maior que zero" } }}
        className="col-12 md:col-6"
      >
        {(field, invalido) => (
          <InputNumber
            inputId={field.name}
            value={field.value}
            onValueChange={(e) => field.onChange(e.value ?? 0)}
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            className={invalido}
          />
        )}
      </CampoForm>

      <CampoForm
        name="data_vencimento"
        label={ehNovo && repeticao !== "avista" ? "1º vencimento" : "Vencimento"}
        control={control}
        rules={{ required: "Vencimento é obrigatório" }}
        className="col-12 md:col-6"
      >
        {(field, invalido) => (
          <Calendar
            inputId={field.name}
            value={deDataISO(field.value)}
            onChange={(e) => field.onChange(e.value ? paraDataISO(e.value as Date) : "")}
            dateFormat="dd/mm/yy"
            showIcon
            className={invalido}
          />
        )}
      </CampoForm>

      {ehNovo && (
        <>
          <CampoForm name="repeticao" label="Repetição" control={control} className="col-12 md:col-6">
            {(field) => (
              <Dropdown
                inputId={field.name}
                value={field.value}
                onChange={(e) => field.onChange(e.value)}
                options={[...REPETICOES]}
                optionLabel="label"
                optionValue="valor"
              />
            )}
          </CampoForm>

          {repeticao !== "avista" && (
            <CampoForm
              name="quantidade"
              label={repeticao === "parcelado" ? "Parcelas" : "Meses"}
              control={control}
              rules={{
                min: { value: 2, message: "Mínimo de 2" },
                max: { value: MAXIMO_REPETICOES, message: `Máximo de ${MAXIMO_REPETICOES}` },
              }}
              className="col-12 md:col-6"
            >
              {(field, invalido) => (
                <InputNumber
                  inputId={field.name}
                  value={field.value}
                  onValueChange={(e) => field.onChange(e.value ?? 0)}
                  showButtons
                  min={2}
                  max={MAXIMO_REPETICOES}
                  className={invalido}
                />
              )}
            </CampoForm>
          )}

          <div className="col-12 mb-3">
            <PreviaParcelas control={control} />
          </div>
        </>
      )}

      {tipo === "receita" ? (
        <CampoForm name="client_id" label="Cliente" control={control} className="col-12">
          {(field) => (
            <Dropdown
              inputId={field.name}
              value={field.value}
              onChange={(e) => field.onChange(e.value ?? null)}
              options={clientes}
              optionLabel="nome"
              optionValue="id"
              placeholder="Opcional"
              filter
              showClear
            />
          )}
        </CampoForm>
      ) : (
        <CampoForm name="fornecedor" label="Fornecedor" control={control} className="col-12">
          {(field) => (
            <InputText
              id={field.name}
              {...field}
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value || null)}
              placeholder="Opcional"
            />
          )}
        </CampoForm>
      )}

      <CampoForm name="observacao" label="Observação" control={control} className="col-12">
        {(field) => (
          <InputTextarea
            id={field.name}
            {...field}
            value={field.value ?? ""}
            onChange={(e) => field.onChange(e.target.value || null)}
            rows={2}
            autoResize
          />
        )}
      </CampoForm>
    </div>
  );
}

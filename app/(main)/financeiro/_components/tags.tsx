import { Tag } from "primereact/tag";
import { TIPOS_LANCAMENTO, TipoLancamento } from "@/types/entidades-banco/financeiro/dominio";

export function TagTipoLancamento({ tipo }: { tipo: TipoLancamento }) {
  const label = TIPOS_LANCAMENTO.find((t) => t.valor === tipo)?.label;
  return tipo === "receita" ? (
    <Tag severity="success" icon="pi pi-arrow-down-left" value={label} />
  ) : (
    <Tag severity="danger" icon="pi pi-arrow-up-right" value={label} />
  );
}

export function TagAtivo({ ativo }: { ativo: boolean }) {
  return ativo ? <Tag severity="success" value="Ativo" /> : <Tag severity="secondary" value="Inativo" />;
}

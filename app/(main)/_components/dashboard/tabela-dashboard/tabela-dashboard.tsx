"use client";

import { useState } from "react";
import TabelaGenerica from "@/components/tabelaGenerica";
import DialogDocumentosCliente from "@/app/(main)/clientes/_components/dialog-documentos-cliente";
import { formatDate } from "@/utils/dateUtil";
import { statusBodyTemplate } from "@/app/(main)/_components/dashboard/tabela-dashboard/document-status-template";
import { Documento } from "@/types/entidades-banco/documento";
import ValorOuTraco from "@/components/valorOuTraco";

interface TabelaDashboardProps {
  documentos: Documento[] | undefined;
  titulo: string;
}

export default function TabelaDashboard({
  documentos,
  titulo,
}: TabelaDashboardProps) {
  const [clienteSelecionado, setClienteSelecionado] = useState<{
    id: string;
    nome: string;
  } | null>(null);

  return (
    <>
      <TabelaGenerica
        value={documentos}
        titulo={titulo}
        selectionMode="single"
        onRowSelect={(doc: Documento) =>
          setClienteSelecionado({ id: doc.client.id, nome: doc.client.nome })
        }
        columns={[
          { field: "client.nome", header: "Nome Cliente", sortable: true },
          { field: "client.cpf_cnpj", header: "CPF/CNPJ", sortable: true },
          {
            field: "numero",
            header: "Documento",
            sortable: true,
            body: (documento: Documento) => (
              <ValorOuTraco valor={documento.numero} />
            ),
          },
          {
            field: "tipo.descricao",
            header: "Tipo Documento",
            sortable: true,
          },
          {
            field: "data_validade",
            header: "Data Validade",
            sortable: true,
            body: (documento: Documento) => formatDate(documento.data_validade),
          },
          {
            field: "status.statusLabel",
            header: "Status",
            sortable: true,
            body: statusBodyTemplate,
          },
        ]}
      />
      {clienteSelecionado && (
        <DialogDocumentosCliente
          clienteId={clienteSelecionado.id}
          nomeCliente={clienteSelecionado.nome}
          visible={!!clienteSelecionado}
          onHide={() => setClienteSelecionado(null)}
        />
      )}
    </>
  );
}

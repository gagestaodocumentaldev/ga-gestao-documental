"use client";

import { ReactNode } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

interface CrudDialogProps {
  visible: boolean;
  titulo: string;
  onHide: () => void;
  onSalvar: () => void;
  salvando: boolean;
  largura?: string;
  children: ReactNode;
  footerExtra?: ReactNode;
}

export default function CrudDialog({
  visible,
  titulo,
  onHide,
  onSalvar,
  salvando,
  largura,
  children,
  footerExtra,
}: CrudDialogProps) {
  const footer = (
    <div className="flex justify-content-between align-items-center w-full">
      <div className="flex gap-2">{footerExtra}</div>
      <div className="flex gap-2">
        <Button
          label="Cancelar"
          icon="pi pi-times"
          text
          onClick={onHide}
          disabled={salvando}
        />
        <Button
          label="Salvar"
          icon="pi pi-check"
          text
          onClick={onSalvar}
          loading={salvando}
        />
      </div>
    </div>
  );

  return (
    <Dialog
      visible={visible}
      style={{ width: largura ?? "50%" }}
      breakpoints={{ "768px": "90vw" }}
      header={titulo}
      modal
      blockScroll
      className="p-fluid"
      footer={footer}
      onHide={onHide}
    >
      {children}
    </Dialog>
  );
}

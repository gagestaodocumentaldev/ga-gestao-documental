"use client";

import { Dialog as DialogPrime, DialogProps } from "primereact/dialog";

// O PrimeReact não tem opção global para isso: todo dialog do sistema passa por aqui para ficar fixo.
export default function Dialog(props: DialogProps) {
  return <DialogPrime draggable={false} {...props} />;
}

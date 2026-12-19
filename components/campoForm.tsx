"use client";

import { ReactNode } from "react";
import {
  Control,
  Controller,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";

interface CampoFormProps<T extends FieldValues, N extends FieldPath<T>> {
  name: N;
  control: Control<T>;
  label: string;
  rules?: RegisterOptions<T, N>;
  /** Classes do bloco; padrão `mb-3`. Em grid, por exemplo `col-12 md:col-6`. */
  className?: string;
  /** Recebe o field e a classe `p-invalid` (vazia se válido) para o input. */
  children: (field: ControllerRenderProps<T, N>, classeInvalido: string) => ReactNode;
}

/** Rótulo + Controller + mensagem de erro, o trio repetido em todo formulário. */
export default function CampoForm<T extends FieldValues, N extends FieldPath<T>>({
  name,
  control,
  label,
  rules,
  className = "mb-3",
  children,
}: CampoFormProps<T, N>) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={name} className="block font-bold">
        {label}
      </label>
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState }) => (
          <>
            {children(field, fieldState.error ? "p-invalid" : "")}
            {fieldState.error && <small className="p-error">{fieldState.error.message}</small>}
          </>
        )}
      />
    </div>
  );
}

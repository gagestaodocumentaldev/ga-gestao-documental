const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

/** Formata enquanto digita: até 11 dígitos como CPF, acima disso como CNPJ. */
export function formatarCpfCnpj(valor: string) {
  const digitos = somenteDigitos(valor).slice(0, 14);
  if (digitos.length <= 11) {
    return digitos
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return digitos
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export const cpfCnpjCompleto = (valor: string) => [11, 14].includes(somenteDigitos(valor).length);

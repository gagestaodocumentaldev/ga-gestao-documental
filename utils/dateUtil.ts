export function formatDate(date?: string | null) {
  if (!date) return "";

  return deDataISO(date)!.toLocaleDateString("pt-BR");
}

export function formatDateTime(date?: string | null) {
  if (!date) return "";

  return new Date(date.replace(" ", "T")).toLocaleString("pt-BR");
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** Data local no formato do banco (`YYYY-MM-DD`), sem o desvio de fuso do toISOString. */
export function paraDataISO(data: Date) {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

// O negócio é no Brasil: "hoje" é o de Brasília no servidor (UTC) e no navegador, como
// nas views do banco.
const formatoBrasilia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

export function hojeISO() {
  return formatoBrasilia.format(new Date());
}

/** `YYYY-MM-DD` → Date local (meia-noite), para os componentes de calendário. */
export function deDataISO(data?: string | null) {
  if (!data) return null;
  const [ano, mes, dia] = data.slice(0, 10).split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

/** Soma meses mantendo o dia; se o mês não tiver o dia (31 → fevereiro), usa o último. */
export function somarMeses(dataISO: string, meses: number) {
  const [ano, mes, dia] = dataISO.split("-").map(Number);
  const ultimoDia = new Date(ano, mes - 1 + meses + 1, 0).getDate();
  return paraDataISO(new Date(ano, mes - 1 + meses, Math.min(dia, ultimoDia)));
}

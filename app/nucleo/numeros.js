// Contas pequenas e números escritos do jeito brasileiro.
export const limita = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

export const numero = (n) => (n == null || n === '' ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 }));

const sinal = (n) => (n > 0 ? '+' : n < 0 ? '−' : '');

/** 0,05 vira "+5%". Abaixo de 10% mostra uma casa. */
export function porcento(parte) {
  const valor = Math.abs(parte * 100);
  const casas = valor < 10 ? { maximumFractionDigits: 1 } : { maximumFractionDigits: 0 };
  return `${sinal(parte)}${(valor < 10 ? valor : Math.round(valor)).toLocaleString('pt-BR', casas)}%`;
}

/** O que a pessoa digitou, com vírgula ou ponto. Vazio, letra ou negativo vira null. */
export function leNumero(texto) {
  const n = parseFloat(String(texto).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : null;
}

export const numeroNoCampo = (n) => (n != null ? String(n).replace('.', ',') : '');

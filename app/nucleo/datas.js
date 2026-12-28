// Dias e horas. Quem chama diz que horas são: aqui dentro ninguém olha o relógio.
import { maiuscula, plural } from './palavras.js';

const DIA = 864e5;
export const DIAS_DA_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const doisNumeros = (n) => String(n).padStart(2, '0');
/** O dia no formato guardado: 2026-10-24. O Calendário pergunta isto milhares de vezes, e o toLocaleDateString é lento demais para ele. */
export function chaveDoDia(quando) {
  const data = new Date(quando);
  return `${data.getFullYear()}-${doisNumeros(data.getMonth() + 1)}-${doisNumeros(data.getDate())}`;
}

/** O meio-dia daquele dia, para o fuso não empurrar a data. */
export const dataDaChave = (chave) => new Date(+chave.slice(0, 4), +chave.slice(5, 7) - 1, +chave.slice(8, 10), 12);

export const mesmoDia = (um, outro) => chaveDoDia(um) === chaveDoDia(outro);

/** Quantos dias de calendário vão de um momento a outro. */
export const diasEntre = (de, ate) => Math.round((dataDaChave(chaveDoDia(ate)) - dataDaChave(chaveDoDia(de))) / DIA);

/** Para dizer "subiu 5 kg em 2 meses". */
export function emQuantoTempo(dias) {
  if (dias < 1) return 'no mesmo dia';
  if (dias < 14) return `em ${plural(dias, 'dia', 'dias')}`;
  if (dias < 30) return 'em menos de um mês';
  const meses = Math.round(dias / 30.4);
  return meses < 24 ? `em ${plural(meses, 'mês', 'meses')}` : `em ${Math.floor(meses / 12)} anos`;
}

export const diaEMes = (quando) => new Date(quando).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

export const porExtenso = (data) => data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

/** "sábado, 24", para onde o mês já se sabe. */
export const diaDaSemana = (data) => `${data.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${data.getDate()}`;

/** "Hoje" ou "Sábado, 24". Os dois dias vêm no formato guardado. */
export const hojeOuODia = (dia, hoje) => (dia === hoje ? 'Hoje' : maiuscula(diaDaSemana(dataDaChave(dia))));

export const hora = (quando) => new Date(quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Segundos de descanso: "45 s", "2 min" ou "1 min 30 s". */
export function tempoDeDescanso(segundos) {
  if (segundos < 60) return `${segundos} s`;
  return segundos % 60 ? `${Math.floor(segundos / 60)} min ${segundos % 60} s` : `${segundos / 60} min`;
}

/** Milissegundos no cronômetro: "3:07". */
export function relogio(ms) {
  const segundos = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}

// Dias e horas. Quem chama diz que horas são: aqui dentro ninguém olha o relógio.
import { limita } from './numeros.js';

const DIA = 864e5;
export const DIAS_DA_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** O dia no formato guardado: 2026-10-24. */
export const chaveDoDia = (quando) => new Date(quando).toLocaleDateString('sv-SE');

/** O meio-dia daquele dia, para o fuso não empurrar a data. */
export const dataDaChave = (chave) => new Date(+chave.slice(0, 4), +chave.slice(5, 7) - 1, +chave.slice(8, 10), 12);

export const mesmoDia = (um, outro) => chaveDoDia(um) === chaveDoDia(outro);

/** Tinta velha: 0 hoje, 1 com 30 dias ou mais. */
export const idadeDaTinta = (quando, agora) => +limita((agora - quando) / DIA / 30, 0, 1).toFixed(2);

export const diaEMes = (quando) => new Date(quando).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

export const porExtenso = (data) => data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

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

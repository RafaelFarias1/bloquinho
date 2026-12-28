// Cadernos com semanas inteiras de treino, para os testes do fogo e do deload.
import { somaSemanas } from '../../app/nucleo/calendario.js';
import { dataDaChave } from '../../app/nucleo/datas.js';
import { caderno, registro, rodada } from './caderno.js';

/** Quarta-feira, 28 de outubro de 2026, às 19:30. */
export const AGORA = new Date(2026, 9, 28, 19, 30).getTime();
export const ESTA_SEMANA = '2026-10-25';

/** Um treino encerrado, a tantos dias do domingo, com um exercício anotado. */
export function treinoEm(domingo, dias, id, { tech = 'normal', ...mudancas } = {}) {
  const quando = dataDaChave(domingo);
  quando.setDate(quando.getDate() + dias);
  const ts = quando.getTime();
  return { sessao: rodada({ id, startedAt: ts, closedAt: ts + 36e5, ...mudancas }), log: registro({ id: `r-${id}`, sid: id, ts, tech }) };
}

export function junta(treinos, settings = {}) {
  const vazio = caderno();
  return { ...vazio, sessions: treinos.map(({ sessao }) => sessao), logs: treinos.map(({ log }) => log), settings: { ...vazio.settings, ...settings } };
}

/** quantos vai da semana mais velha até a atual: [3, 3, 0] são duas semanas de três treinos, e nesta nenhum. */
export const semanas = (quantos, settings) => junta(quantos.flatMap((treinos, i) =>
  Array.from({ length: treinos }, (_, dia) => treinoEm(somaSemanas(ESTA_SEMANA, i + 1 - quantos.length), dia % 3, `s${i}-${dia}`))), settings);

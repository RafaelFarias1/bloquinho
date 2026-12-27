import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrumaRodadas, daRodadaAosAntigos, fechaRodada } from '../../app/nucleo/fechamento.js';
import { caderno, exercicio, registro, rodada } from '../apoio/caderno.js';

const HORA = 3600e3, comeco = rodada().startedAt;
const doisExercicios = [{ id: 'peito', name: 'Peito', exercises: [exercicio(), exercicio('normal', { id: 'rosca' })] }];

test('fechar guarda o nome do treino e diz se ficou abaixo do normal', () => {
  const aberta = rodada({ name: 'Antigo' }), meu = caderno({ workouts: doisExercicios, sessions: [aberta], logs: [registro()] });
  fechaRodada(meu, aberta, doisExercicios[0], comeco + HORA);
  assert.deepEqual([aberta.name, aberta.closedAt, aberta.below], ['Peito', comeco + HORA, true]);
});

test('depois de 6 horas parada, a rodada fecha na hora do último registro', () => {
  const meu = caderno({ workouts: doisExercicios, sessions: [rodada()], logs: [registro()] });
  assert.equal(arrumaRodadas(meu, registro().ts + 6 * HORA), false);
  assert.equal(arrumaRodadas(meu, registro().ts + 6 * HORA + 1), true);
  assert.equal(meu.sessions[0].closedAt, registro().ts);
});

test('rodada completa fecha, e a fechada sem registro some', () => {
  const meu = caderno({ sessions: [rodada(), rodada({ id: 'vazia', closedAt: 1 }), rodada({ id: 'corrida', kind: 'free', wid: null, closedAt: 1 })], logs: [registro()] });
  assert.equal(arrumaRodadas(meu, comeco + HORA), true);
  assert.deepEqual(meu.sessions.map(({ id }) => id), ['rodada-1', 'corrida']);
  assert.ok(meu.sessions[0].closedAt);
});

test('treino apagado fecha a rodada sem perder o nome dela', () => {
  const meu = caderno({ workouts: [], sessions: [rodada()], logs: [registro()] });
  arrumaRodadas(meu, comeco + HORA);
  assert.deepEqual([meu.sessions[0].name, meu.sessions[0].below], ['Peito', false]);
});

test('registros de antes das rodadas ganham uma por treino e por dia', () => {
  const semRodada = (id, day) => registro({ id, day, sid: undefined });
  const meu = caderno({ logs: [semRodada('a', '2026-10-20'), semRodada('b', '2026-10-20'), semRodada('c', '2026-10-21')] });
  daRodadaAosAntigos(meu, comeco + HORA);
  assert.deepEqual(meu.sessions.map(({ id }) => id), ['d-peito-2026-10-20', 'd-peito-2026-10-21']);
  assert.equal(meu.logs[0].sid, 'd-peito-2026-10-20');
});

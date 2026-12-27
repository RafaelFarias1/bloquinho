import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diasTreinados, estaCompleta, exerciciosFeitos, rodadaAberta, rodadaMostrada, rodadasDoTreino, ultimaAtividade, ultimosPorExercicio } from '../../app/nucleo/rodadas.js';
import { caderno, exercicio, registro, rodada } from '../apoio/caderno.js';

const DIA = 864e5;

test('a rodada está completa quando todo exercício tem registro nela', () => {
  const treino = { id: 'peito', exercises: [exercicio(), exercicio('normal', { id: 'rosca' })] };
  const meu = caderno({ workouts: [treino], sessions: [rodada()], logs: [registro()] });
  assert.equal(estaCompleta(meu, treino, rodada()), false);
  meu.logs.push(registro({ id: 'r2', eid: 'rosca' }));
  assert.equal(estaCompleta(meu, treino, rodada()), true);
  assert.equal(estaCompleta(meu, { exercises: [] }, rodada()), false, 'treino vazio nunca fecha sozinho');
  assert.equal(exerciciosFeitos(meu, 'rodada-1'), 2);
});

test('mostra a rodada aberta ou, sem ela, a última com algo anotado', () => {
  const velha = rodada({ closedAt: 1 }), vazia = rodada({ id: 'vazia', startedAt: velha.startedAt + DIA, closedAt: 1 });
  const meu = caderno({ sessions: [vazia, velha], logs: [registro()] });
  assert.deepEqual(rodadasDoTreino(meu, 'peito'), [velha]);
  assert.equal(rodadaMostrada(meu, 'peito'), velha);
  const aberta = rodada({ id: 'aberta', startedAt: velha.startedAt + 2 * DIA });
  meu.sessions.push(aberta);
  assert.equal(rodadaAberta(meu, 'peito'), aberta);
  assert.equal(rodadaMostrada(meu, 'peito'), aberta);
  assert.equal(rodadaMostrada(meu, 'costas'), null);
});

test('a última atividade é o último registro ou o começo', () => {
  assert.equal(ultimaAtividade(caderno(), rodada()), rodada().startedAt);
  assert.equal(ultimaAtividade(caderno({ logs: [registro()] }), rodada()), registro().ts);
});

test('exercício repetido na rodada vale o último', () => {
  const ultimos = ultimosPorExercicio([registro({ id: 'a' }), registro({ id: 'b', eid: 'rosca' }), registro({ id: 'c' })]);
  assert.deepEqual(ultimos.map(({ id }) => id), ['c', 'b']);
});

test('calendário: entram as rodadas com registro e as outras atividades, na ordem do dia', () => {
  const treino = rodada(), manha = rodada({ id: 'corrida', kind: 'free', wid: null, startedAt: treino.startedAt - 3600e3 });
  const vazia = rodada({ id: 'vazia', startedAt: treino.startedAt + DIA });
  const dias = diasTreinados(caderno({ sessions: [treino, manha, vazia], logs: [registro()] }));
  assert.deepEqual([...dias.keys()], ['2026-10-20']);
  assert.deepEqual(dias.get('2026-10-20').map(({ id }) => id), ['corrida', 'rodada-1']);
});

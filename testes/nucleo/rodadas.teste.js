import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diasTreinados, estaCompleta, exerciciosFeitos, proximoExercicio, rodadaAberta, rodadasDoTreino, ultimaAtividade, ultimosPorExercicio } from '../../app/nucleo/rodadas.js';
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

test('separa a rodada aberta das feitas com algo anotado', () => {
  const velha = rodada({ closedAt: 1 }), vazia = rodada({ id: 'vazia', startedAt: velha.startedAt + DIA, closedAt: 1 });
  const meu = caderno({ sessions: [vazia, velha], logs: [registro()] });
  assert.deepEqual(rodadasDoTreino(meu, 'peito'), [velha]);
  assert.equal(rodadaAberta(meu, 'peito'), undefined);
  const aberta = rodada({ id: 'aberta', startedAt: velha.startedAt + 2 * DIA });
  meu.sessions.push(aberta);
  assert.equal(rodadaAberta(meu, 'peito'), aberta);
  assert.equal(rodadaAberta(meu, 'costas'), undefined);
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

test('o próximo é o que vem depois do último anotado, e os pulados voltam no fim', () => {
  const treino = { id: 'peito', exercises: ['a', 'b', 'c', 'd'].map((id) => exercicio('normal', { id })) }, aberta = rodada();
  const depoisDe = (...feitos) => proximoExercicio(caderno({ logs: feitos.map((eid, i) => registro({ id: `r${i}`, eid })) }), treino, aberta)?.id;
  assert.equal(proximoExercicio(caderno(), treino, undefined).id, 'a');
  assert.deepEqual([depoisDe(), depoisDe('a'), depoisDe('c'), depoisDe('c', 'd'), depoisDe('c', 'd', 'a'), depoisDe('a', 'b', 'c', 'd')], ['a', 'b', 'd', 'a', 'b', undefined]);
});

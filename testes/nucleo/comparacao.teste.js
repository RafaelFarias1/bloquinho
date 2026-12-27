// A comparação com o treino anterior.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparaRodada, ficouAbaixo, resultadoDe, resultadoDoDia } from '../../app/nucleo/comparacao.js';
import { caderno, exercicio, registro, rodada } from '../apoio/caderno.js';

const antes = rodada({ closedAt: 1 }), agora = rodada({ id: 'rodada-2', startedAt: antes.startedAt + 7 * 864e5, closedAt: 1 });
const deHoje = (mudancas) => registro({ id: 'hoje', sid: 'rodada-2', ts: agora.startedAt, ...mudancas });

function compara(registros, exercicios = [exercicio()]) {
  const meu = caderno({ workouts: [{ id: 'peito', exercises: exercicios }], sessions: [antes, agora], logs: registros });
  return { meu, treino: meu.workouts[0], comparacao: comparaRodada(meu, meu.workouts[0], agora) };
}

test('sem nada anotado não tem comparação, e na primeira vez não tem percentual', () => {
  assert.equal(compara([registro()]).comparacao, null);
  const { comparacao } = compara([deHoje()]);
  assert.deepEqual([comparacao.parte, comparacao.comparadas, comparacao.quandoAntes], [null, 0, null]);
});

test('progrediu 10%', () => {
  const { meu, treino, comparacao } = compara([registro({ load: 40 }), deHoje({ load: 44 })]);
  assert.equal(comparacao.parte, 0.1);
  assert.equal(comparacao.quandoAntes, antes.startedAt);
  assert.equal(ficouAbaixo(meu, treino, agora), false);
  assert.equal(resultadoDe(meu, agora), 'up');
});

test('ficou abaixo: menos volume ou treino pela metade', () => {
  const menos = compara([registro({ load: 40 }), deHoje({ load: 36 })]);
  assert.equal(ficouAbaixo(menos.meu, menos.treino, agora), true);
  assert.equal(resultadoDe(menos.meu, agora), 'down');
  const metade = compara([deHoje()], [exercicio(), exercicio('normal', { id: 'rosca' })]);
  assert.equal(ficouAbaixo(metade.meu, metade.treino, agora), true);
});

test('com musculação na rodada, o cardio fica fora do percentual', () => {
  const esteira = { tech: 'time', eid: 'esteira', load: null, reps: [] };
  const exercicios = [exercicio(), exercicio('time', { id: 'esteira' })];
  const juntos = compara([registro({ load: 40 }), registro({ ...esteira, id: 'e1', total: 10 }), deHoje({ load: 44 }), deHoje({ ...esteira, id: 'e2', total: 30 })], exercicios);
  assert.equal(juntos.comparacao.parte, 0.1);
  assert.equal(juntos.comparacao.comparadas, 2);
  const soCardio = compara([registro({ ...esteira, total: 10 }), deHoje({ ...esteira, total: 15 })], exercicios);
  assert.equal(soCardio.comparacao.parte, 0.5);
});

test('exercício que não estava no treino anterior aparece sem comparação', () => {
  const { comparacao } = compara([registro(), deHoje(), deHoje({ id: 'novo', eid: 'rosca' })]);
  assert.deepEqual(comparacao.linhas.map(({ agora: { eid }, antes: anterior }) => [eid, Boolean(anterior)]), [['supino', true], ['rosca', false]]);
});

test('a cor no calendário: atividade avulsa, rodada já marcada e treino apagado', () => {
  assert.equal(resultadoDe(caderno(), rodada({ kind: 'free' })), 'free');
  assert.equal(resultadoDe(caderno(), rodada({ below: true })), 'down');
  assert.equal(resultadoDe(caderno({ workouts: [] }), rodada()), 'keep');
});

test('o dia tem a cor do último treino, e a da atividade só quando não teve treino', () => {
  const fraco = rodada({ id: 'a', below: true }), igual = rodada({ id: 'b' }), corrida = rodada({ id: 'c', kind: 'free' }), meu = caderno({ workouts: [] });
  assert.equal(resultadoDoDia(meu, [igual, fraco]), 'down');
  assert.equal(resultadoDoDia(meu, [fraco, igual]), 'keep');
  assert.equal(resultadoDoDia(meu, [fraco, corrida]), 'down', 'a corrida depois do treino não troca a cor');
  assert.equal(resultadoDoDia(meu, [corrida]), 'free');
  assert.equal(resultadoDoDia(meu, []), null);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TECNICAS, blocoDoMeio, configuracao, minimoDeReps, resumoCurto, tecnicaDe, unidadeDe } from '../../app/nucleo/tecnicas.js';
import { exercicio } from '../apoio/caderno.js';

test('as cinco técnicas, com os números de cada uma', () => {
  const numeros = Object.entries(TECNICAS).map(([chave, t]) => [chave, t.mode, t.blocks, t.reps, t.rest, t.goal, t.lastMax]);
  assert.deepEqual(numeros, [
    ['normal', 'sets', 3, 10, 90, 0, false],
    ['muscle', 'fixed', 6, 4, 10, 20, true],
    ['cluster', 'fixed', 5, 3, 20, 20, false],
    ['restpause', 'count', 3, 0, 15, 20, false],
    ['time', 'time', 1, 0, 0, 20, false],
  ]);
});

test('técnica desconhecida vira séries normais', () => assert.equal(tecnicaDe({ tech: 'nova' }), TECNICAS.normal));

test('o que fica guardado com cada registro', () => {
  assert.deepEqual(configuracao(exercicio('muscle')), { tech: 'muscle', mode: 'fixed', lastMax: true, blocks: 6, reps: 4, rest: 10, goal: 20, repsMin: null });
});

test('faixa de reps: de 5 a 9', () => {
  const cfg = configuracao(exercicio('normal', { goal: 5, reps: 9 }));
  assert.equal(cfg.repsMin, 5);
  assert.equal(minimoDeReps(cfg), 5);
  assert.equal(resumoCurto(cfg), '3 × 5 a 9');
  assert.match(TECNICAS.normal.regra(cfg), /de 5 a 9 reps.*Ficou abaixo de 5\? Baixa\./);
});

test('sem faixa, ou com o mínimo no lugar errado, as reps são fixas', () => {
  for (const goal of [0, 10, 12]) assert.equal(configuracao(exercicio('normal', { goal })).repsMin, null);
  assert.equal(minimoDeReps(configuracao(exercicio())), 10);
});

test('o resumo de cada jeito', () => {
  const resumo = (tech) => resumoCurto(configuracao(exercicio(tech)));
  assert.equal(resumo('muscle'), '6 × 4');
  assert.equal(resumo('restpause'), '3 blocos');
  assert.equal(resumo('time'), '20 min');
});

test('série é feminina e bloco é masculino', () => {
  assert.equal(unidadeDe(configuracao(exercicio())).unico, 'Série única. Vai!');
  assert.equal(unidadeDe(configuracao(exercicio('muscle'))).unico, 'Bloco único. Vai!');
});

test('a zona da falha começa no bloco do meio', () => {
  assert.deepEqual([1, 5, 6].map((blocks) => blocoDoMeio({ blocks })), [1, 3, 3]);
});

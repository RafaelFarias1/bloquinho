// Subir, manter ou baixar o peso: o que o app faz hoje, caso por caso.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avalia } from '../../app/nucleo/progressao.js';
import { configuracao } from '../../app/nucleo/tecnicas.js';
import { exercicio } from '../apoio/caderno.js';

const resultado = (cfg, reps, carga) => {
  const { verdict, next, failBlock } = avalia(cfg, reps, carga);
  return [verdict, next, failBlock];
};

test('séries normais', () => {
  const cfg = configuracao(exercicio());
  assert.deepEqual(resultado(cfg, [10, 10, 10], 40), ['up', 42, null], 'fechou tudo: sobe 5%');
  assert.deepEqual(resultado(cfg, [13, 13, 13], 40), ['up', 44, null], 'sobrou 3 reps em todas: sobe 10%');
  assert.deepEqual(resultado(cfg, [10, 9, 8], 40), ['keep', 40, 2], 'chegou perto: mantém');
  assert.deepEqual(resultado(cfg, [8, 7, 6], 40), ['down', 36, 1], 'média abaixo de 75%: baixa 10%');
  assert.deepEqual(resultado(cfg, [10], 40), ['keep', 40, null], 'parou antes com série boa: mantém');
});

test('faixa de reps: baixa só abaixo do mínimo', () => {
  const cfg = configuracao(exercicio('normal', { goal: 5, reps: 9 }));
  assert.deepEqual(resultado(cfg, [9, 9, 9], 40), ['up', 42, null]);
  assert.deepEqual(resultado(cfg, [6, 5, 5], 40), ['keep', 40, 1]);
  assert.deepEqual(resultado(cfg, [5, 4, 4], 40), ['down', 36, 1]);
});

test('Muscle Round: falhar no 3º ou no 4º bloco é o certo', () => {
  const cfg = configuracao(exercicio('muscle'));
  assert.deepEqual(resultado(cfg, [4, 2], 40), ['down', 36, 2]);
  assert.deepEqual(resultado(cfg, [4, 4, 3], 40), ['keep', 40, 3]);
  assert.deepEqual(resultado(cfg, [4, 4, 4, 4, 4, 5], 40), ['up', 42, null]);
  assert.deepEqual(resultado(cfg, [4, 4, 4, 4, 4, 8], 40), ['up', 44, null], 'dobrou no último: sobe mais');
  assert.deepEqual(resultado(cfg, [4, 4, 4], 40), ['keep', 40, 4], 'parou depois do 3º: a falha é o 4º');
});

test('Cluster set não tem bloco no máximo', () => {
  assert.deepEqual(resultado(configuracao(exercicio('cluster')), [3, 3, 3, 3, 9], 100), ['up', 105, null]);
});

test('Rest-pause soma as reps e nunca baixa', () => {
  const cfg = configuracao(exercicio('restpause'));
  assert.deepEqual(resultado(cfg, [10, 6, 4], 40), ['up', 42, null]);
  assert.deepEqual(resultado(cfg, [5, 2, 1], 40), ['keep', 40, null]);
});

test('cardio compara os minutos com a meta', () => {
  const cfg = configuracao(exercicio('time'));
  assert.deepEqual(avalia(cfg, [], null, 20), { total: 20, verdict: 'up', failBlock: null, next: null, big: false });
  assert.equal(avalia(cfg, [], null, 19).verdict, 'keep');
  assert.equal(avalia(cfg, [], null, undefined).total, 0);
});

test('o passo da carga: pelo menos meio quilo abaixo de 10 e um quilo dali para cima', () => {
  const sobe = (carga) => avalia(configuracao(exercicio()), [10, 10, 10], carga).next;
  const baixa = (carga) => avalia(configuracao(exercicio()), [1, 1, 1], carga).next;
  assert.deepEqual([4, 9.5, 10, 18, 82.5].map(sobe), [4.5, 10, 11, 19, 87]);
  assert.deepEqual([0.5, 4, 10, 82.5].map(baixa), [0, 3.5, 9, 74]);
});

test('sem carga, só diz o veredito', () => {
  assert.deepEqual(resultado(configuracao(exercicio()), [10, 10, 10], null), ['up', null, null]);
  assert.deepEqual(resultado(configuracao(exercicio()), [10, 10, 10], 0), ['up', 0, null]);
});

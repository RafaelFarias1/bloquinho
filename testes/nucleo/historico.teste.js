// O gráfico do histórico: um ponto por treino, com o peso mais alto, e quanto a pessoa subiu.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pontosDoGrafico, quantoSubiu, separaPorTreino } from '../../app/nucleo/historico.js';
import { registro } from '../apoio/caderno.js';

const COMECO = new Date(2026, 9, 1, 10).getTime(), DIA = 864e5;
/** Um registro por treino, um treino a cada dois dias. */
const treinos = (...mudancas) => mudancas.map((mudou, i) => registro({ id: `r${i}`, sid: `s${i}`, ts: COMECO + i * 2 * DIA, ...mudou }));
const valores = (registros, cardio = false) => {
  const { medida, pontos } = pontosDoGrafico(registros, cardio);
  return [medida, ...pontos.map(({ valor }) => valor)];
};

test('com peso, cada ponto é o peso mais alto do treino', () => {
  assert.deepEqual(valores(treinos({ loads: [40, 45, 42] }, { load: 44 })), ['peso', 45, 44]);
});

test('o exercício anotado duas vezes no mesmo treino dá um ponto só, com o último resultado', () => {
  const registros = treinos({ load: 40 }, { load: 50, verdict: 'down' }, { load: 45, verdict: 'keep' });
  registros[2].sid = registros[1].sid;
  assert.deepEqual(pontosDoGrafico(registros, false).pontos.map(({ valor, resultado }) => [valor, resultado]), [[40, 'up'], [50, 'keep']]);
  assert.deepEqual(separaPorTreino(registros).map((feitos) => feitos.length), [1, 2]);
});

test('sem peso são as repetições, e no cardio os minutos', () => {
  assert.deepEqual(valores(treinos({ load: null, reps: [10, 9] }, { load: null, reps: [10, 10] })), ['reps', 19, 20]);
  const corridas = treinos({ tech: 'time', load: null, reps: [], total: 20 }, { tech: 'time', load: null, reps: [], total: 25 });
  assert.deepEqual(valores(corridas, true), ['minutos', 20, 25]);
});

test('treino sem carga anotada não derruba a linha do peso, e cardio não se mistura', () => {
  assert.deepEqual(valores(treinos({ load: 40 }, { load: null }, { tech: 'time', load: null, reps: [], total: 30 }, { load: 42 })), ['peso', 40, 42]);
});

test('mostra só os dez últimos treinos', () => {
  const doze = treinos(...Array.from({ length: 12 }, (_, i) => ({ load: 40 + i })));
  assert.deepEqual(valores(doze), ['peso', 42, 43, 44, 45, 46, 47, 48, 49, 50, 51]);
});

test('diz quanto subiu do primeiro para o último ponto, e só quando o peso subiu', () => {
  const subiu = (...mudancas) => quantoSubiu(pontosDoGrafico(treinos(...mudancas), false));
  assert.deepEqual(subiu({ load: 40 }, { load: 50 }, { load: 42.5 }), { quilos: 2.5, dias: 4 });
  assert.equal(subiu({ load: 40 }, { load: 50 }, { load: 40 }), null);
  assert.equal(subiu({ load: 40 }, { load: 38 }), null);
  assert.equal(subiu({ load: null, reps: [5] }, { load: null, reps: [10] }), null, 'mais repetições não são quilos');
});

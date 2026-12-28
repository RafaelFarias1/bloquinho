import assert from 'node:assert/strict';
import { test } from 'node:test';
import { juntaPorDia, maisNovaQue } from '../../app/nucleo/por-dia.js';

const maior = (uma, outra) => Math.max(uma ?? 0, outra);

test('junta dia por dia e id por id, sem mudar nenhum dos dois', () => {
  const umas = { seg: { a: 1, b: 5 } }, outras = { seg: { b: 2, c: 3 }, ter: { a: 4 }, qua: null };
  assert.deepEqual(juntaPorDia(umas, outras, maior), { seg: { a: 1, b: 5, c: 3 }, ter: { a: 4 }, qua: {} });
  assert.deepEqual([umas, outras], [{ seg: { a: 1, b: 5 } }, { seg: { b: 2, c: 3 }, ter: { a: 4 }, qua: null }]);
  assert.deepEqual(juntaPorDia(undefined, undefined, maior), {});
});

test('a mudança é sempre mais nova que a de antes, mesmo com o relógio atrasado', () => {
  assert.deepEqual([maisNovaQue(undefined, 100), maisNovaQue({ quando: 50 }, 100), maisNovaQue({ quando: 500 }, 100)], [100, 100, 501]);
});

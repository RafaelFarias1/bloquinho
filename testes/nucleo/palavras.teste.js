import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lista, maiuscula, minuscula, plural } from '../../app/nucleo/palavras.js';

test('lista usa vírgula e "e"', () => {
  assert.equal(lista([10]), '10');
  assert.equal(lista([10, 9, 8]), '10, 9 e 8');
});

test('plural só não vale para um', () => {
  assert.equal(plural(1, 'dia', 'dias'), '1 dia');
  assert.equal(plural(0, 'dia', 'dias'), '0 dias');
});

test('maiúscula muda só a primeira letra', () => {
  assert.equal(maiuscula('sábado, 24 de outubro'), 'Sábado, 24 de outubro');
});

test('minúscula no meio da frase, menos em sigla', () => {
  assert.deepEqual(['Pernas', 'HIIT', 'Ombro e Costas', ''].map(minuscula), ['pernas', 'HIIT', 'ombro e Costas', '']);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leNumero, limita, numero, numeroNoCampo, porcento } from '../../app/nucleo/numeros.js';

test('número sai com vírgula e uma casa', () => {
  assert.equal(numero(82.5), '82,5');
  assert.equal(numero(1234.56), '1.234,6');
  assert.equal(numero(0), '0');
  assert.equal(numero(null), '—');
  assert.equal(numero(''), '—');
});

test('porcentagem tem sinal, e uma casa só abaixo de 10', () => {
  assert.equal(porcento(0.0526), '+5,3%');
  assert.equal(porcento(-0.0526), '−5,3%');
  assert.equal(porcento(0.256), '+26%');
  assert.equal(porcento(0), '0%');
});

test('lê o que a pessoa digitou', () => {
  assert.equal(leNumero('37,5'), 37.5);
  assert.equal(leNumero('37.55'), 37.6);
  for (const errado of ['', 'abc', '-3', null]) assert.equal(leNumero(errado), null);
});

test('o número volta para o campo com vírgula, e o vazio continua vazio', () => {
  assert.equal(numeroNoCampo(37.5), '37,5');
  assert.equal(numeroNoCampo(0), '0');
  assert.equal(numeroNoCampo(null), '');
});

test('limita segura o valor entre o menor e o maior', () => {
  assert.deepEqual([limita(-1, 0, 5), limita(3, 0, 5), limita(9, 0, 5)], [0, 3, 5]);
});

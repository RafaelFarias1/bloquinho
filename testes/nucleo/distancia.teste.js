import assert from 'node:assert/strict';
import { test } from 'node:test';
import { andaDistancia, distanciaEscrita, distanciaNoCampo, leDistancia, unidadeDaDistancia } from '../../app/nucleo/distancia.js';

test('só correr, pedalar, nadar e caminhada têm distância, e a natação é em metros', () => {
  assert.deepEqual(['Corrida', 'Bike', ' caminhada ', 'Natação'].map(unidadeDaDistancia), ['km', 'km', 'km', 'm']);
  for (const nome of ['Jiu-jitsu', 'Futebol', 'Corda', 'Alongamento', 'Dança', 'Leitura', 'Yoga', 'Vôlei', '', null]) assert.equal(unidadeDaDistancia(nome), null);
});

test('muda de meio em meio quilômetro, ou de 50 em 50 metros, e volta a ficar vazia no zero', () => {
  assert.deepEqual([andaDistancia(null, 'km', 1), andaDistancia(5200, 'km', 1), andaDistancia(5200, 'km', -1), andaDistancia(500, 'km', -1), andaDistancia(null, 'km', -1)], [500, 5700, 4700, null, null]);
  assert.deepEqual([andaDistancia(null, 'm', 1), andaDistancia(1500, 'm', -1), andaDistancia(30, 'm', -1)], [50, 1450, null]);
});

test('o que a pessoa escreve vira metros, com vírgula ou ponto', () => {
  assert.deepEqual(['5,2', '5.2', '5,2 km', '21,0975', '0', '', 'abc', '-3', '99999'].map((texto) => leDistancia(texto, 'km')), [5200, 5200, 5200, 21100, null, null, null, null, 999e3]);
  assert.deepEqual(['1500', '1.500', '750,4'].map((texto) => leDistancia(texto, 'm')), [1500, 1500, 750]);
});

test('a distância aparece com vírgula, no campo e no calendário', () => {
  assert.deepEqual([distanciaNoCampo(null, 'km'), distanciaNoCampo(5200, 'km'), distanciaNoCampo(1500, 'm')], ['', '5,2', '1500']);
  assert.deepEqual([distanciaEscrita(5200, 'km'), distanciaEscrita(10000, 'km'), distanciaEscrita(5250, 'km'), distanciaEscrita(1500, 'm')], ['5,2 km', '10 km', '5,25 km', '1.500 m']);
});

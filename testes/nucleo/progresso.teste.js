import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diferenca, direcao, pesoMaisAlto, resumoDoRegistro, textoDaCarga, volume } from '../../app/nucleo/progresso.js';
import { registro } from '../apoio/caderno.js';

test('volume é carga × reps', () => {
  assert.equal(volume(registro({ load: 40, reps: [10, 10, 10] })), 1200);
  assert.equal(volume(registro({ load: null, reps: [10, 10] })), 20, 'sem carga conta só as reps');
  assert.equal(volume(registro({ loads: [40, 45, null], reps: [10, 8, 5] })), 765, 'cada série com a sua carga');
  assert.equal(volume(registro({ tech: 'time', total: 25, load: null })), 25, 'no cardio são os minutos');
});

test('a diferença é em relação ao treino anterior', () => {
  const { parte } = diferenca(registro({ load: 44 }), registro({ load: 40 }));
  assert.equal(parte, 0.1);
  assert.equal(diferenca(registro(), registro({ reps: [], total: 0 })).parte, 0, 'anterior vazio não divide por zero');
});

test('até meio por cento é igual', () => {
  assert.deepEqual([0.006, 0.005, 0, -0.005, -0.006].map(direcao), ['up', 'keep', 'keep', 'keep', 'down']);
});

test('carga em texto, com a menor e a maior', () => {
  assert.equal(textoDaCarga(registro({ load: 40 })), '40');
  assert.equal(textoDaCarga(registro({ loads: [45, 40, null] })), '40–45');
  assert.equal(textoDaCarga(registro({ load: null })), null);
  assert.equal(textoDaCarga(registro({ loads: [null, null] })), null);
});

test('o peso mais alto é o da série mais pesada que saiu', () => {
  assert.equal(pesoMaisAlto(registro({ loads: [40, 45, 42] })), 45);
  assert.equal(pesoMaisAlto(registro({ loads: [40, 50], reps: [10, 0] })), 40, 'a série de 50 não saiu');
  assert.equal(pesoMaisAlto(registro({ tech: 'muscle', load: 30 })), 30, 'nos blocos a carga é uma só');
  assert.deepEqual([registro({ load: null }), registro({ load: 0 }), registro({ loads: [null, null, null] })].map(pesoMaisAlto), [null, null, null]);
});

test('resumo do registro', () => {
  assert.equal(resumoDoRegistro(registro({ reps: [10, 9, 8] })), '40 kg · 27 reps');
  assert.equal(resumoDoRegistro(registro({ reps: [10, 9, 8] }), true), '40 kg · 10·9·8 reps');
  assert.equal(resumoDoRegistro(registro({ load: null })), '30 reps');
  assert.equal(resumoDoRegistro(registro({ tech: 'time', total: 25, km: 3.2 })), '25 min · 3,2 km');
});

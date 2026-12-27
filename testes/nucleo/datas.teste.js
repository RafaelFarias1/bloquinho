import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chaveDoDia, dataDaChave, diaEMes, hora, idadeDaTinta, mesmoDia, porExtenso, relogio, tempoDeDescanso } from '../../app/nucleo/datas.js';

const NOITE = new Date(2026, 9, 24, 23, 50).getTime();

test('o dia guardado é o do relógio da pessoa, até perto da meia-noite', () => {
  assert.equal(chaveDoDia(NOITE), '2026-10-24');
  assert.equal(chaveDoDia(NOITE + 20 * 60e3), '2026-10-25');
  assert.equal(mesmoDia(NOITE, NOITE + 20 * 60e3), false);
});

test('a chave vira o meio-dia daquele dia e volta igual', () => {
  const data = dataDaChave('2026-10-24');
  assert.equal(data.getHours(), 12);
  assert.equal(chaveDoDia(data), '2026-10-24');
});

test('datas e horas em português', () => {
  assert.equal(diaEMes(NOITE), '24/10');
  assert.equal(hora(NOITE), '23:50');
  assert.equal(porExtenso(dataDaChave('2026-10-24')), 'sábado, 24 de outubro');
});

test('a tinta envelhece até 30 dias', () => {
  const dias = (n) => idadeDaTinta(NOITE - n * 864e5, NOITE);
  assert.deepEqual([dias(0), dias(15), dias(30), dias(90)], [0, 0.5, 1, 1]);
});

test('descanso em segundos ou minutos', () => {
  assert.deepEqual([45, 60, 90, 120].map(tempoDeDescanso), ['45 s', '1 min', '1 min 30 s', '2 min']);
});

test('cronômetro', () => {
  assert.deepEqual([-5, 9000, 187000].map(relogio), ['0:00', '0:09', '3:07']);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chaveDoDia, dataDaChave, diaDaSemana, diaEMes, diasEntre, emQuantoTempo, hora, mesmoDia, porExtenso, relogio, tempoDeDescanso } from '../../app/nucleo/datas.js';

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
  assert.equal(diaDaSemana(dataDaChave('2026-10-24')), 'sábado, 24');
});

test('os dias entre dois momentos são os do calendário', () => {
  assert.deepEqual([diasEntre(NOITE, NOITE + 5 * 60e3), diasEntre(NOITE, NOITE + 20 * 60e3), diasEntre(NOITE - 25 * 864e5, NOITE)], [0, 1, 25]);
});

test('em quanto tempo, em palavras', () => {
  assert.deepEqual([0, 1, 13, 14, 25, 30, 61, 365, 800].map(emQuantoTempo), ['no mesmo dia', 'em 1 dia', 'em 13 dias', 'em menos de um mês', 'em menos de um mês', 'em 1 mês', 'em 2 meses', 'em 12 meses', 'em 2 anos']);
});

test('descanso em segundos ou minutos', () => {
  assert.deepEqual([45, 60, 90, 120].map(tempoDeDescanso), ['45 s', '1 min', '1 min 30 s', '2 min']);
});

test('cronômetro', () => {
  assert.deepEqual([-5, 9000, 187000].map(relogio), ['0:00', '0:09', '3:07']);
});

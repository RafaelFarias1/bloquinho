import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  andaCochilo, andaHora, duracao, ehCochilo, ehHoraDeDeitar, horaDeAcordar, horaDoRelogio, horaEscrita, metaDoSono, metaEscrita, metasDoSonoAndando, noMinuto, planoDoSono, proximaVez,
  sonoLigado, sonoQueResta,
} from '../../app/nucleo/hora-de-dormir.js';

const HOJE = '2026-10-24', as = (hora, minuto = 0, segundo = 0) => new Date(2026, 9, 24, hora, minuto, segundo).getTime();
const SETE = 420, com = (settings = {}, sonos = {}) => ({ settings, sonos });

test('começa ligado, às 7:00 e com 7 horas de meta', () => {
  assert.deepEqual([sonoLigado(com()), horaDeAcordar(com()), metaDoSono(com(), HOJE)], [true, SETE, SETE]);
  assert.equal(sonoLigado(com({ sonoLigado: { valor: false, quando: 1 } })), false);
});

test('a hora de acordar anda de 15 em 15 minutos e passa da meia-noite', () => {
  assert.deepEqual([andaHora(SETE, 1), andaHora(SETE, -1), andaHora(0, -1), andaHora(1425, 1)], [435, 405, 1425, 0]);
});

test('o cochilo anda de 5 em 5 e nunca fica sem tempo', () => {
  assert.deepEqual([andaCochilo(30, 1), andaCochilo(30, -1), andaCochilo(5, -1)], [35, 25, 5]);
});

test('a meta vai de 4 a 12 horas, de meia em meia, e só vale de hoje em diante', () => {
  const settings = { metasDoSono: metasDoSonoAndando(com(), HOJE, 1, 9) };
  assert.deepEqual(settings.metasDoSono, { [HOJE]: { minutos: 450, quando: 9 } });
  assert.deepEqual(['2026-10-23', HOJE, '2026-10-25'].map((dia) => metaDoSono(com(settings), dia)), [SETE, 450, 450]);
  const anda = (de, sentido) => metasDoSonoAndando(com({ metasDoSono: { [HOJE]: { minutos: de, quando: 1 } } }), HOJE, sentido, 2)[HOJE].minutos;
  assert.deepEqual([anda(240, -1), anda(720, 1)], [240, 720]);
});

test('a próxima vez de uma hora é hoje ou amanhã, e nunca agora', () => {
  assert.equal(proximaVez(SETE, as(6, 59)), as(7));
  assert.equal(proximaVez(SETE, as(7)), as(31));
  assert.equal(sonoQueResta(SETE, as(23, 0, 40)), 480, 'os segundos não tiram um minuto');
});

test('longe de acordar e antes da hora de deitar é cochilo', () => {
  const plano = { hora: SETE, meta: SETE };
  assert.deepEqual([as(6, 59), as(7), as(14), as(18, 59), as(19), as(23)].map((agora) => ehCochilo(plano, agora)), [false, true, true, true, false, false]);
  assert.equal(ehCochilo({ hora: SETE, meta: 720 }, as(18)), false, 'com 12 horas de meta, às 18:00 já é hora de deitar');
});

test('a hora de deitar aparece uma hora antes e vai até a de acordar, com a hora e a meta da pessoa', () => {
  assert.deepEqual([as(22, 59), as(23), as(24), as(30, 59), as(31)].map((agora) => ehHoraDeDeitar(com(), agora)), [false, true, true, true, false]);
  const outra = com({ horaDeAcordar: { valor: 360, quando: 1 }, metasDoSono: { [HOJE]: { minutos: 480, quando: 1 } } });
  assert.deepEqual(planoDoSono(outra, as(20)), { hora: 360, meta: 480 });
  assert.deepEqual([ehHoraDeDeitar(outra, as(20, 59)), ehHoraDeDeitar(outra, as(21))], [false, true]);
  assert.equal(ehHoraDeDeitar(com({ sonoLigado: { valor: false, quando: 1 } }), as(23)), false);
});

test('quem acordou de manhã não vê mais naquela noite, mas um cochilo antes da hora de deitar não conta', () => {
  const acordou = (quando) => com({}, { s: { deitou: as(20), acordou: quando } });
  assert.equal(ehHoraDeDeitar(acordou(as(30)), as(30, 10)), false);
  assert.equal(ehHoraDeDeitar(acordou(as(23, 10)), as(23, 20)), true);
  assert.equal(ehHoraDeDeitar(com({}, { s: { dia: HOJE, apagado: true } }), as(23, 20)), true);
});

test('as horas e a duração se leem como no desenho', () => {
  assert.deepEqual([horaEscrita(SETE), horaEscrita(1395), horaDoRelogio(as(0, 5))], ['7:00', '23:15', '0:05']);
  assert.deepEqual([0, 30, 60, 440, 480, 425].map(duracao), ['0 min', '30 min', '1 h', '7 h 20', '8 h', '7 h 05']);
  assert.deepEqual([metaEscrita(420), metaEscrita(450)], ['7 horas', '7 horas e meia']);
  assert.equal(noMinuto(as(9, 1, 59)), as(9, 1));
});

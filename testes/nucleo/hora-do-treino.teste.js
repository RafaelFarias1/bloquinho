import assert from 'node:assert/strict';
import { test } from 'node:test';
import { horaDeCostume, pertoDaHoraDoTreino } from '../../app/nucleo/hora-do-treino.js';
import { caderno, registro, rodada } from '../apoio/caderno.js';

/** Um treino por dia, do mais velho para o mais novo, cada um a esta hora: [19, 10] ou 19. */
const treinosAs = (horas, mudancas = () => ({})) => caderno({
  sessions: horas.map((quando, i) => { const inicio = new Date(2026, 9, 10 + i, ...[quando].flat()).getTime(); return rodada({ id: `s${i}`, startedAt: inicio, closedAt: inicio + 3600e3, ...mudancas(i) }); }),
  logs: horas.map((_, i) => registro({ id: `l${i}`, sid: `s${i}` })),
});
const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();

test('a hora de costume é a do meio entre os últimos cinco treinos', () => {
  assert.equal(horaDeCostume(treinosAs([6, 6, 6, 19, 18, 7, [18, 30], 20])), 18 * 60 + 30);
  assert.equal(horaDeCostume(treinosAs([7, 19, 18])), 18 * 60, 'com menos de cinco, usa os que tem');
  assert.equal(horaDeCostume(treinosAs([18, 19])), 19 * 60, 'com dois, é a hora de um deles, e não uma em que ninguém treina');
  assert.equal(horaDeCostume(caderno()), null);
});

test('só conta treino feito: nem o aberto, nem a atividade, nem o que não tem exercício', () => {
  assert.equal(horaDeCostume(treinosAs([18, 7, 7], (i) => (i ? { closedAt: null } : {}))), 18 * 60);
  assert.equal(horaDeCostume(treinosAs([18, 7, 7], (i) => (i ? { kind: 'free' } : {}))), 18 * 60);
  assert.equal(horaDeCostume({ ...treinosAs([18, 7, 7]), logs: [registro({ sid: 's0' })] }), 18 * 60);
});

test('a hora do treino vai de uma hora antes até três horas depois', () => {
  const perto = (costume, ...quando) => quando.map((agora) => pertoDaHoraDoTreino(treinosAs([costume]), agora));
  assert.deepEqual(perto(18, as(16, 59), as(17), as(18), as(21), as(21, 1)), [false, true, true, true, false]);
  assert.deepEqual(perto(22, as(20, 59), as(21), as(0, 30), as(1), as(1, 1)), [false, true, true, true, false], 'passa da meia-noite');
  assert.deepEqual(perto([0, 30], as(23, 29), as(23, 30), as(3, 30)), [false, true, true]);
  assert.equal(pertoDaHoraDoTreino(caderno(), as(18)), false);
});

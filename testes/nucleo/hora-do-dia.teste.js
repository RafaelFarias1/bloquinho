import assert from 'node:assert/strict';
import { test } from 'node:test';
import { horaDoDia, jaDeu } from '../../app/nucleo/hora-do-dia.js';

const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime(), SEMPRE_AS_15 = { settings: { sempreAs: 900 } };

test('a hora do dia são os minutos desde a meia-noite, e na demonstração ela fica parada', () => {
  assert.deepEqual([as(0), as(15, 7), as(23, 59)].map((agora) => horaDoDia({ settings: {} }, agora)), [0, 907, 1439]);
  assert.deepEqual([as(0), as(23)].map((agora) => horaDoDia(SEMPRE_AS_15, agora)), [900, 900]);
  assert.deepEqual([jaDeu({ settings: {} }, 15, as(14, 59)), jaDeu({ settings: {} }, 15, as(15)), jaDeu(SEMPRE_AS_15, 15, as(1)), jaDeu(SEMPRE_AS_15, 18, as(23))], [false, true, true, false]);
});

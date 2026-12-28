// Quando o app avisa da semana de deload, e quando os treinos ficam leves.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emDeload, horaDoDeload } from '../../app/nucleo/deload.js';
import { AGORA, ESTA_SEMANA, semanas } from '../apoio/semanas.js';

const SEMANA = 7 * 864e5, seis = (settings) => semanas([3, 3, 3, 3, 3, 3, 0], settings);

test('avisa na semana seguinte a seis seguidas, e quem já tem mais vê logo', () => {
  assert.equal(horaDoDeload(seis(), AGORA), true);
  assert.equal(horaDoDeload(semanas([3, 3, 3, 3, 3, 3]), AGORA), false, 'a sexta semana é esta: o aviso é na próxima');
  assert.equal(horaDoDeload(semanas([...Array(10).fill(3), 0]), AGORA), true);
  assert.equal(horaDoDeload(semanas([3, 3, 3, 1, 3, 3, 3, 0]), AGORA), false);
});

test('adiar cala o aviso só nesta semana', () => {
  const adiado = semanas([3, 3, 3, 3, 3, 3, 3], { deloadAdiado: ESTA_SEMANA });
  assert.equal(horaDoDeload(adiado, AGORA), false);
  assert.equal(horaDoDeload(adiado, AGORA + SEMANA), true);
});

test('aceitar deixa a semana leve até sábado, e o aviso só volta depois de mais seis', () => {
  const aceito = seis({ deloads: { [ESTA_SEMANA]: 'aceitou' } });
  assert.deepEqual([horaDoDeload(aceito, AGORA), emDeload(aceito, AGORA)], [false, true]);
  assert.equal(emDeload(aceito, new Date(2026, 9, 31, 23, 59).getTime()), true);
  assert.equal(emDeload(aceito, new Date(2026, 10, 1, 0, 1).getTime()), false);
  const ha = (quantas) => ({ deloads: { [quantas]: 'aceitou' } }), treze = [...Array(13).fill(3), 0];
  assert.equal(horaDoDeload(semanas(treze, ha('2026-09-13')), AGORA), false, 'cinco semanas depois do deload');
  assert.equal(horaDoDeload(semanas(treze, ha('2026-09-06')), AGORA), true, 'seis semanas depois do deload');
});

test('desistir volta ao normal nesta semana, e o aviso volta na seguinte', () => {
  const desistiu = semanas([3, 3, 3, 3, 3, 3, 3], { deloads: { [ESTA_SEMANA]: 'desistiu' } });
  assert.deepEqual([horaDoDeload(desistiu, AGORA), emDeload(desistiu, AGORA)], [false, false]);
  assert.equal(horaDoDeload(desistiu, AGORA + SEMANA), true);
});

test('se o fogo apaga, o aviso some até completar seis novas', () => {
  assert.equal(horaDoDeload(seis(), AGORA + SEMANA), false);
  assert.equal(emDeload(seis(), AGORA), false);
});

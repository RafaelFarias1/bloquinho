import assert from 'node:assert/strict';
import { test } from 'node:test';
import { momentoDoDia } from '../../app/nucleo/dia.js';
import { caderno, registro, rodada } from '../apoio/caderno.js';

const HOJE = '2026-10-24', as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();
const agua = (copos) => ({ cuidados: { [HOJE]: { agua: { cel: copos } } } });
const DESLIGADA = { settings: { aguaLigada: { valor: false, quando: 1 } } };
const treinou = (mudancas = {}) => ({ sessions: [rodada({ startedAt: as(8), closedAt: as(9), ...mudancas })], logs: [registro({ ts: as(8, 30) })] });
const momento = (partes, quando = as(9, 30)) => momentoDoDia(caderno(Object.assign({}, ...partes)), quando);

test('a manhã vai até o meio-dia, sem nenhum copo', () => {
  assert.equal(momento([], as(0, 1)), 'manha');
  assert.equal(momento([], as(11, 59)), 'manha');
  assert.equal(momento([], as(12)), 'treino');
  assert.equal(momento([agua(1)]), 'treino');
});

test('com a água desligada, um treino aberto ou um já feito, a manhã não aparece', () => {
  assert.equal(momento([DESLIGADA]), 'treino');
  assert.equal(momento([treinou({ closedAt: null })]), 'treino');
  assert.equal(momento([treinou()]), 'feito');
});

test('quem ainda não tem treino não vê a manhã', () => {
  const exemplo = { ...caderno().workouts[0], example: true };
  assert.equal(momento([{ workouts: [] }]), 'treino');
  assert.equal(momento([{ workouts: [exemplo] }]), 'treino');
});

test('o dia completo pede um treino da lista e a meta de copos', () => {
  assert.deepEqual([7, 8, 9].map((copos) => momento([treinou(), agua(copos)], as(19))), ['feito', 'completo', 'completo']);
  assert.equal(momento([treinou(), agua(8), DESLIGADA], as(19)), 'feito', 'com a água desligada fica sempre a de treino feito');
  assert.equal(momento([agua(8)], as(19)), 'treino');
});

test('outra atividade, como jiu-jitsu, não vale como o treino do dia', () => {
  const jiu = { sessions: [rodada({ kind: 'free', wid: null, name: 'Jiu-jitsu', startedAt: as(8), closedAt: as(8) })] };
  assert.equal(momento([jiu, agua(8)], as(19)), 'treino');
  assert.equal(momento([jiu]), 'manha');
});

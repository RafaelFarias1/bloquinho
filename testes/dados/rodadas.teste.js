// Os dois lados do que a pessoa anota: o que muda no caderno e o que a tela recebe de volta.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { abreCaderno, caderno } from '../../app/dados/caderno.js';
import { apagaRascunho, guardaRascunho, leRascunho } from '../../app/dados/rascunho.js';
import { anotaExercicio, anotaMotivo, apagaRegistro, comecaRodada, desfazRodadaVazia, encerraTreino } from '../../app/dados/rodadas.js';
import { apagaTreino, criaTreino, daNomeAoTreino, descartaSeVazio, trocaTecnica } from '../../app/dados/treinos.js';
import { criaAparelho } from '../apoio/pagina.js';
import { exercicio } from '../apoio/caderno.js';

const AGORA = new Date(2026, 9, 24, 19, 30).getTime(), HORA = 3600e3;
mock.timers.enable({ apis: ['Date'], now: AGORA });

beforeEach(() => {
  mock.timers.setTime(AGORA);
  globalThis.localStorage = criaAparelho();
  abreCaderno({ id: 'ana', email: '' });
  caderno.workouts.push({ id: 'peito', name: 'Peito', example: true, exercises: [exercicio(), exercicio('normal', { id: 'rosca', name: 'Rosca' })] });
});

function anota(eid = 'supino') {
  const { rodada, nova } = comecaRodada('peito');
  return anotaExercicio({ wid: 'peito', eid, sid: rodada.id, newSession: nova, load: 40, loads: [40, 40, 40], reps: [10, 10, 10] });
}

test('a rodada fecha com o último exercício', () => {
  const primeiro = anota();
  assert.deepEqual([primeiro.fechou, primeiro.treino.example], [false, false], 'anotar no exemplo faz ele virar treino da pessoa');
  const segundo = anota('rosca');
  assert.equal(segundo.fechou, true);
  assert.deepEqual([segundo.rodada.closedAt, segundo.rodada.below, caderno.sessions.length], [AGORA, false, 1]);
});

test('série aberta quando a rodada já fechou começa outra rodada', () => {
  const { rodada } = anota();
  encerraTreino('peito');
  const { rodada: outra } = anotaExercicio({ wid: 'peito', eid: 'supino', sid: rodada.id, load: 40, loads: [40], reps: [10] });
  assert.notEqual(outra.id, rodada.id);
});

test('encerrar pela metade fica abaixo do normal, e o motivo fica na rodada', () => {
  anota();
  const rodada = encerraTreino('peito');
  assert.equal(rodada.below, true);
  assert.equal(encerraTreino('peito'), null);
  assert.equal(anotaMotivo(rodada.id, ['sono'], ' dormi pouco '), true);
  assert.deepEqual([rodada.reasons, rodada.reasonNote], [['sono'], 'dormi pouco']);
  assert.equal(anotaMotivo(rodada.id, [], '  '), false);
});

test('rodada sem nada anotado se desfaz, e a com registro não', () => {
  const { rodada } = comecaRodada('peito');
  desfazRodadaVazia(rodada.id);
  assert.equal(caderno.sessions.length, 0);
  desfazRodadaVazia(anota().rodada.id);
  assert.equal(caderno.sessions.length, 1);
});

test('apagar o único registro tira a rodada fechada do calendário', () => {
  const { registro } = anota();
  encerraTreino('peito');
  apagaRegistro(registro.id);
  assert.deepEqual([caderno.logs, caderno.sessions], [[], []]);
});

test('apagar o treino mantém o que já foi feito', () => {
  anota();
  apagaTreino('peito');
  assert.deepEqual([caderno.workouts.length, caderno.sessions.length, caderno.logs.length], [0, 1, 1]);
});

test('treino criado e abandonado sem nada escrito some', () => {
  const { id } = criaTreino();
  assert.equal(descartaSeVazio(id), true);
  const outro = criaTreino();
  daNomeAoTreino(outro.id, 'Costas');
  assert.equal(descartaSeVazio(outro.id), false);
});

test('escolher a técnica que já estava não muda nada', () => {
  assert.equal(trocaTecnica('peito', 'supino', 'normal'), false);
  assert.equal(caderno.workouts[0].example, true);
  assert.equal(trocaTecnica('peito', 'supino', 'muscle'), true);
});

test('a série em andamento volta por até 3 horas', () => {
  const serie = { wid: 'peito', eid: 'supino', sid: 's', phase: 'rest', restEnd: AGORA + 60e3, reps: [10], ask: 'fail' };
  guardaRascunho(serie);
  assert.deepEqual([leRascunho().phase, leRascunho().ask], ['rest', null]);
  mock.timers.setTime(AGORA + 2 * HORA);
  assert.equal(leRascunho().phase, 'work', 'o descanso acabou enquanto o app estava fechado');
  mock.timers.setTime(AGORA + 3 * HORA + 1);
  assert.equal(leRascunho(), null);
});

test('série que nem começou ou de exercício apagado não volta', () => {
  for (const serie of [{ wid: 'peito', eid: 'supino', phase: 'ready' }, { wid: 'peito', eid: 'sumiu', phase: 'work' }]) {
    guardaRascunho(serie);
    assert.equal(leRascunho(), null);
  }
  apagaRascunho();
  assert.equal(leRascunho(), null);
});

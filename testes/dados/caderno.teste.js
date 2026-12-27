import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { NOMES, guarda, le, leObjeto } from '../../app/dados/aparelho.js';
import { abreCaderno, caderno, fechaCaderno, mudaAjustes, poeExemploSeVazio, quandoSalvar, salva, trazDeAntesDaConta } from '../../app/dados/caderno.js';
import { criaAparelho } from '../apoio/pagina.js';
import { exercicio, registro } from '../apoio/caderno.js';

const ANA = { id: 'ana', email: 'ana@teste.app' };
const treino = (id, mudancas) => ({ id, name: id, exercises: [exercicio()], ...mudancas });

beforeEach(() => {
  globalThis.localStorage = criaAparelho();
  fechaCaderno();
  quandoSalvar(() => {}, () => {});
});

test('o que foi salvo volta igual, e cada conta tem o seu caderno', () => {
  abreCaderno(ANA);
  caderno.workouts.push(treino('peito'));
  mudaAjustes({ theme: 'dark' });
  abreCaderno({ id: 'bia', email: '' });
  assert.deepEqual([caderno.workouts, caderno.settings.theme], [[], 'auto']);
  abreCaderno(ANA);
  assert.deepEqual([caderno.workouts, caderno.settings.theme, caderno.settings.seeded], [[treino('peito')], 'dark', true]);
});

test('o formato guardado é o mesmo do app antigo', () => {
  abreCaderno(ANA);
  salva();
  assert.deepEqual(leObjeto(NOMES.caderno('ana')), {
    workouts: [], logs: [], sessions: [], settings: { sound: true, voice: true, hideHow: false, seeded: false, theme: 'auto' },
  });
});

test('registros de antes das rodadas ganham rodada ao abrir', () => {
  guarda(NOMES.caderno('ana'), { workouts: [treino('peito')], logs: [registro({ sid: undefined })] });
  abreCaderno(ANA);
  assert.equal(caderno.logs[0].sid, 'd-peito-2026-10-20');
  assert.equal(caderno.sessions.length, 1);
});

test('caderno estragado não impede o app de abrir', () => {
  guarda(NOMES.caderno('ana'), { workouts: [], logs: 'estragado' });
  abreCaderno(ANA);
  assert.equal(caderno.pessoa, ANA);
});

test('salvar avisa a conta, e aparelho cheio avisa a pessoa', () => {
  const avisos = [];
  quandoSalvar(() => avisos.push('salvou'), () => avisos.push('falhou'));
  salva();
  assert.deepEqual(avisos, [], 'sem ninguém na conta não salva');
  abreCaderno(ANA);
  salva();
  globalThis.localStorage.setItem = () => { throw new Error('cheio'); };
  salva();
  assert.deepEqual(avisos, ['salvou', 'falhou', 'salvou']);
});

test('o caderno de antes do login vai para a primeira conta, uma vez só', () => {
  guarda(NOMES.antesDaConta, { seeded: true, workouts: [treino('velho'), treino('exemplo', { example: true })], logs: [registro({ wid: 'velho', sid: undefined })], settings: { sound: false } });
  abreCaderno(ANA);
  caderno.workouts.push(treino('peito'));
  assert.equal(trazDeAntesDaConta(false), true);
  assert.deepEqual(caderno.workouts.map(({ id }) => id), ['peito', 'velho'], 'o treino de exemplo não vem para conta que já tem treinos');
  assert.deepEqual([caderno.logs.length, caderno.settings.sound], [1, true]);
  assert.equal(le(NOMES.antesDaConta), null);
  assert.ok(leObjeto(NOMES.antesDaContaLevado), 'fica uma cópia no aparelho');
  assert.equal(trazDeAntesDaConta(false), false);
});

test('na conta vazia vêm também os ajustes, e só o exemplo não conta como caderno', () => {
  guarda(NOMES.antesDaConta, { seeded: true, workouts: [treino('velho')], settings: { sound: false } });
  abreCaderno(ANA);
  assert.equal(trazDeAntesDaConta(true), true);
  assert.equal(caderno.settings.sound, false);
  guarda(NOMES.antesDaConta, { seeded: false, workouts: [treino('exemplo', { example: true })] });
  assert.equal(trazDeAntesDaConta(true), false);
});

test('conta nova ganha um treino de exemplo, e quem já mexeu não', () => {
  abreCaderno(ANA);
  assert.equal(poeExemploSeVazio(), true);
  assert.equal(caderno.workouts[0].example, true);
  fechaCaderno();
  abreCaderno(ANA);
  mudaAjustes({ sound: false });
  assert.equal(poeExemploSeVazio(), false);
});

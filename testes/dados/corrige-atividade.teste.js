// Corrigir uma atividade: a anotação nova fica no lugar da antiga, no aparelho e na conta, e a antiga não fica em lugar nenhum.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { fichaDaAtividade, fichaEmBranco } from '../../app/nucleo/atividades.js';
import { abreAba } from '../apoio/abas.js';
import { criaAparelho } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app';
let banco, pessoa, abas;

/** Uma aba com uma corrida anotada no dia 20, já na conta. */
async function comCorrida() {
  const aba = await abre();
  aba.anotaAtividade({ ...fichaEmBranco('2026-10-20', 'Corrida'), nota: 'nota antiga' });
  await aba.troca.busca();
  return aba;
}

async function abre() {
  const aba = await abreAba(pessoa);
  abas.push(aba);
  return aba;
}

const corrige = (aba, mudou) => aba.corrigeAtividade({ ...fichaDaAtividade(aba.caderno.sessions[0]), ...mudou });
const naConta = () => banco.linhas('sessions', EMAIL).map(({ name, note, minutes, started_at: quando }) => [name, note, minutes, new Date(quando).getDate()]);
const noAparelho = () => [...localStorage.dados.values()].join('\n');

beforeEach(() => {
  mock.timers.enable({ apis: ['Date'], now: new Date(2026, 9, 24, 19, 30).getTime() });
  banco = criaBanco();
  pessoa = banco.criaConta(EMAIL, 'segredo');
  abas = [];
  globalThis.localStorage = criaAparelho();
  globalThis.location = { hash: '', pathname: '/', search: '', origin: 'https://app.teste' };
  globalThis.supabase = criaSupabaseFalso(banco);
});

afterEach(() => {
  for (const aba of abas) aba.fecha();
  mock.timers.reset();
});

test('fica uma atividade só, no mesmo dia, e a antiga some do aparelho e da conta', async () => {
  const aba = await comCorrida();
  assert.deepEqual(naConta(), [['Corrida', 'nota antiga', 30, 20]]);
  const { id, startedAt } = aba.caderno.sessions[0];
  assert.equal(corrige(aba, { atividade: 'Bike', minutos: 45, nota: 'nota nova' }), true);
  await aba.troca.busca();
  assert.deepEqual(naConta(), [['Bike', 'nota nova', 45, 20]]);
  assert.deepEqual(aba.caderno.sessions.map((rodada) => [rodada.id, rodada.startedAt]), [[id, startedAt]]);
  assert.ok(noAparelho().includes('nota nova'));
  assert.doesNotMatch(noAparelho(), /nota antiga|Corrida/);
  assert.doesNotMatch(JSON.stringify(banco.tabelas), /nota antiga|Corrida/);
});

test('de corrida para jiu-jitsu e de volta: a ficha entra e sai junto', async () => {
  const aba = await comCorrida();
  corrige(aba, { atividade: 'Jiu-jitsu', rolas: 4, golpes: ['Kimura'] });
  assert.deepEqual(aba.caderno.sessions[0].details, { tipo: 'bjj', kimono: true, rolas: 4, golpes: ['Kimura'] });
  corrige(aba, { atividade: 'Corrida' });
  assert.equal(aba.caderno.sessions[0].details, null);
});

test('a distância e o esforço sobem com a atividade, voltam em outro aparelho e saem quando não fazem mais sentido', async () => {
  const aba = await comCorrida();
  corrige(aba, { metros: 5200, esforco: 'medio' });
  await aba.troca.busca();
  assert.deepEqual(JSON.parse(banco.linhas('sessions', EMAIL)[0].below_note), { metros: 5200, esforco: 'medio' });
  globalThis.localStorage = criaAparelho();
  const noutro = await abre();
  await noutro.troca.busca();
  const { metros, esforco, nota } = fichaDaAtividade(noutro.caderno.sessions[0]);
  assert.deepEqual([metros, esforco, nota], [5200, 'medio', 'nota antiga']);
  corrige(noutro, { atividade: 'Yoga' });
  assert.deepEqual(noutro.caderno.sessions[0].details, { esforco: 'medio' }, 'a yoga não tem distância');
  corrige(noutro, { atividade: 'Leitura' });
  assert.equal(noutro.caderno.sessions[0].details, null);
});

test('a outra aba aberta não traz a antiga de volta', async () => {
  const uma = await comCorrida(), outra = await abre();
  corrige(uma, { atividade: 'Bike', nota: 'nota nova' });
  outra.mudaAjustes({ sound: false });
  await outra.troca.busca();
  assert.deepEqual(naConta(), [['Bike', 'nota nova', 30, 20]]);
  assert.doesNotMatch(noAparelho(), /nota antiga/);
});

test('atividade apagada enquanto a pessoa corrigia não volta', async () => {
  const aba = await comCorrida(), ficha = fichaDaAtividade(aba.caderno.sessions[0]);
  aba.apagaAtividade(ficha.sid);
  assert.equal(aba.corrigeAtividade({ ...ficha, nota: 'nova' }), false);
  assert.deepEqual(aba.caderno.sessions, []);
});

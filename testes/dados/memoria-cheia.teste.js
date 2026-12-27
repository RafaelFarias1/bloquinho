// O caderno guardado no celular ficou velho, porque a memória encheu ou a troca parou no meio.
// Ao abrir o app de novo, o que falta nele continua na conta e volta para o celular.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, guarda, leObjeto } from '../../app/dados/aparelho.js';
import { abreCaderno, caderno, fechaCaderno, guardaRegistro, quandoSalvar, salvaMudanca } from '../../app/dados/caderno.js';
import { Nuvem } from '../../app/dados/nuvem.js';
import { apagaRegistro } from '../../app/dados/rodadas.js';
import { Troca } from '../../app/dados/troca.js';
import { exercicio, registro, rodada } from '../apoio/caderno.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', ANA = 'pessoa-1', CADERNO = NOMES.caderno(ANA), COPIA = NOMES.nuvem(ANA);
mock.timers.enable({ apis: ['setTimeout'] });
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
define('navigator', { onLine: true });
let banco, troca, cheio;

/** Fecha o app e abre de novo: só vale o que ficou guardado no aparelho. */
function abre() {
  troca?.para();
  fechaCaderno();
  abreCaderno({ id: ANA, email: EMAIL });
  troca = new Troca(new Nuvem());
  troca.comeca(ANA, caderno, () => {});
}

const naConta = () => banco.linhas('exercise_logs', EMAIL).map(({ id }) => id).sort();
const noCaderno = () => caderno.logs.map(({ id }) => id).sort();
const noAparelho = () => leObjeto(CADERNO).logs.map(({ id }) => id).sort();

function anota(id) {
  guardaRegistro(registro({ id }));
  salvaMudanca();
}

beforeEach(async () => {
  banco = criaBanco();
  banco.criaConta(EMAIL, 'segredo');
  globalThis.supabase = criaSupabaseFalso(banco);
  globalThis.localStorage = criaAparelho();
  const { setItem } = localStorage;
  cheio = false;
  localStorage.setItem = (nome, valor) => {
    if (cheio && nome === CADERNO) throw new Error('QuotaExceededError');
    setItem(nome, valor);
  };
  quandoSalvar(() => {}, () => {});
  abre();
  caderno.workouts.push({ id: 'peito', name: 'Peito', exercises: [exercicio()] });
  caderno.sessions.push(rodada({ closedAt: 1.7e12 }));
  anota('r1');
  await troca.busca();
});

test('o treino que não coube no aparelho continua na conta e volta', async () => {
  cheio = true;
  anota('r2');
  await troca.sobe();
  assert.deepEqual([naConta(), noAparelho()], [['r1', 'r2'], ['r1']]);
  cheio = false;
  abre();
  await troca.busca();
  assert.deepEqual([naConta(), noCaderno(), noAparelho()], [['r1', 'r2'], ['r1', 'r2'], ['r1', 'r2']]);
});

test('o mesmo vale se o app abre sem internet e só depois sobe', async () => {
  cheio = true;
  anota('r2');
  await troca.sobe();
  abre();
  banco.semInternet = true;
  await troca.busca();
  banco.semInternet = false;
  await troca.sobe();
  assert.deepEqual(naConta(), ['r1', 'r2']);
});

test('o que a pessoa apagou com a memória cheia não volta', async () => {
  cheio = true;
  apagaRegistro('r1');
  await troca.sobe();
  assert.deepEqual([naConta(), noAparelho()], [[], ['r1']]);
  cheio = false;
  abre();
  await troca.busca();
  assert.deepEqual([naConta(), noCaderno()], [[], []]);
});

test('o que a pessoa apagou sem internet ainda sai da conta', async () => {
  apagaRegistro('r1');
  abre();
  await troca.busca();
  assert.deepEqual([naConta(), noCaderno()], [[], []]);
});

test('o treino de outro aparelho desceu, a internet caiu antes de subir e o app fechou: ele continua na conta', async () => {
  banco.tabelas.exercise_logs.push({ ...banco.tabelas.exercise_logs[0], id: 'r2' });
  caderno.settings.theme = 'dark';
  banco.antesDe = ({ acao }) => { banco.semInternet = acao !== 'le'; };
  assert.deepEqual(await troca.busca(), { ok: false });
  banco.antesDe = () => {};
  banco.semInternet = false;
  abre();
  await troca.busca();
  assert.deepEqual([naConta(), noCaderno()], [['r1', 'r2'], ['r1', 'r2']]);
});

test('caderno velho deixado pela versão anterior: sem o selo na cópia, nada se apaga na conta', async () => {
  const velho = leObjeto(CADERNO);
  anota('r2');
  await troca.sobe();
  const { selo, ...copia } = leObjeto(COPIA);
  assert.ok(selo, 'a versão nova põe o selo');
  guarda(CADERNO, velho);
  guarda(COPIA, copia);
  abre();
  await troca.sobe();
  assert.deepEqual(naConta(), ['r1', 'r2']);
  await troca.busca();
  assert.deepEqual([naConta(), noCaderno()], [['r1', 'r2'], ['r1', 'r2']]);
});

test('a versão anterior mexeu na cópia e deixou o selo de antes: também não se apaga nada', async () => {
  const velho = leObjeto(CADERNO), { selo } = leObjeto(COPIA);
  anota('r2');
  await troca.sobe();
  guarda(CADERNO, velho);
  guarda(COPIA, { ...leObjeto(COPIA), selo });
  abre();
  await troca.busca();
  assert.deepEqual([naConta(), noCaderno()], [['r1', 'r2'], ['r1', 'r2']]);
});

test('caderno que sumiu ou não se lê não apaga os treinos da conta', async () => {
  for (const estragado of ['', '{estragado', '{"workouts":[],"logs":"estragado"}']) {
    guarda(CADERNO, estragado);
    abre();
    await troca.busca();
    assert.deepEqual([naConta(), noCaderno()], [['r1'], ['r1']]);
  }
});

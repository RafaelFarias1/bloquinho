// Quem está no meio de um exercício abre a demonstração e volta: tudo o que é dela continua no celular.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { NOMES, le, leObjeto } from '../../app/dados/aparelho.js';
import { abreCaderno, caderno, salvaMudanca, trazDeAntesDaConta } from '../../app/dados/caderno.js';
import { guardaRascunho, leRascunho } from '../../app/dados/rascunho.js';
import { exercicio, registro } from '../apoio/caderno.js';
import { abreApp, criaAparelho } from '../apoio/pagina.js';

const PESSOA = { id: 'pessoa-1', email: 'ana@teste.app' };
const SERIE = { wid: 'peito', eid: 'supino', sid: 's1', phase: 'work', load: 42, loads: [42], reps: [10] };
const DE_ANTES = { seeded: true, workouts: [{ id: 'velho', name: 'Treino antigo', exercises: [exercicio()] }], logs: [registro({ wid: 'velho', sid: undefined })] };
/** A série como a versão anterior guardava, num nome só. */
const DA_VERSAO_ANTERIOR = { ...SERIE, eid: 'crucifixo', load: 12, savedAt: Date.now() };
let pagina;

before(async () => {
  globalThis.localStorage = criaAparelho({ 'bloquinho:v1': JSON.stringify(DE_ANTES) });
  abreCaderno(PESSOA);
  caderno.workouts.push({ id: 'peito', name: 'Peito', exercises: [exercicio(), exercicio('normal', { id: 'crucifixo', name: 'Crucifixo' })] });
  salvaMudanca();
  guardaRascunho(SERIE);
  pagina = await abreApp({ busca: '?demo=novo', agora: Date.now(), guardado: Object.fromEntries(localStorage.dados) });
});

test('a demonstração abre sem o exercício da pessoa e sem o caderno de antes da conta', () => {
  assert.match(pagina.texto, /Hoje é dia de|Primeiro copo|Hora de deitar/, 'até o meio-dia a água vem antes, e de noite a hora de deitar');
  assert.equal(pagina.tem('sai-da-serie'), false);
  assert.doesNotMatch(pagina.texto, /Treino antigo/);
  assert.equal(leObjeto(NOMES.caderno('demo')).workouts.some(({ id }) => id === 'velho'), false);
});

test('fazer um exercício na demonstração e sair dela não mexe no da pessoa', async () => {
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('comeca-treino');
  await pagina.tocaComCalma('terminou');
  await pagina.toca('sai-da-serie');
  await pagina.toca('sai-da-serie');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('sai-da-conta');
  await pagina.toca('sai-da-conta');
  abreCaderno(PESSOA);
  const { phase, load, reps } = leRascunho();
  assert.deepEqual({ phase, load, reps }, { phase: 'work', load: 42, reps: [10] });
});

test('o caderno de antes da conta continua podendo ir para a conta de verdade', () => {
  assert.ok(le('bloquinho:v1'));
  assert.equal(trazDeAntesDaConta(false), true);
  assert.ok(caderno.workouts.some(({ id }) => id === 'velho'));
});

test('o exercício guardado pela versão anterior espera a conta que tem ele', () => {
  localStorage.setItem('bloquinho:run', JSON.stringify(DA_VERSAO_ANTERIOR));
  for (const id of ['demo', 'pessoa-2']) {
    abreCaderno({ id, email: '' });
    assert.equal(leRascunho(true), null);
  }
  abreCaderno(PESSOA);
  assert.equal(leRascunho().load, 12);
  assert.equal(le('bloquinho:run'), null);
});

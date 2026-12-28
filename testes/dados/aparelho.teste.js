import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { NOMES, apaga, guarda, le, leObjeto } from '../../app/dados/aparelho.js';
import { criaAparelho } from '../apoio/pagina.js';

beforeEach(() => { globalThis.localStorage = criaAparelho(); });

test('os nomes guardados não mudam: mudar apaga a entrada e os treinos da pessoa', () => {
  const fixos = Object.values(NOMES).map((nome) => (typeof nome === 'function' ? nome('conta-1') : nome));
  assert.deepEqual(fixos, [
    'bloquinho:v1', 'bloquinho:v1:levado', 'bloquinho:run', 'bloquinho:auth', 'bloquinho:theme', 'bloquinho:install-seen',
    'bloquinho:u:conta-1', 'bloquinho:u:conta-1:nuvem', 'bloquinho:u:conta-1:run', 'bloquinho:u:conta-1:cuidados', 'bloquinho:u:conta-1:sono',
    'bloquinho:u:conta-1:comida', 'bloquinho:u:conta-1:habitos', 'bloquinho:u:conta-1:dieta',
  ]);
});

test('guarda, lê e apaga', () => {
  assert.equal(guarda('a', { b: 1 }), true);
  guarda('tema', 'dark');
  assert.deepEqual([leObjeto('a'), le('tema')], [{ b: 1 }, 'dark']);
  apaga('a');
  assert.equal(leObjeto('a'), null);
});

test('texto estragado, aparelho cheio e sem permissão não derrubam o app', () => {
  guarda('a', '{estragado');
  assert.equal(leObjeto('a'), null);
  const recusa = () => { throw new Error('QuotaExceededError'); };
  globalThis.localStorage = { getItem: recusa, setItem: recusa, removeItem: recusa };
  assert.deepEqual([guarda('a', 1), le('a'), apaga('a')], [false, null, undefined]);
});

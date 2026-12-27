import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conviteJaFoiFechado, marcaConviteFechado } from '../../app/dados/convite.js';
import { criaAparelho } from '../apoio/pagina.js';

test('o convite fechado fica lembrado, também o que foi fechado no app antigo', () => {
  globalThis.localStorage = criaAparelho();
  assert.equal(conviteJaFoiFechado(), false);
  marcaConviteFechado();
  assert.equal(conviteJaFoiFechado(), true);
  globalThis.localStorage = criaAparelho({ 'bloquinho:install-seen': '1' });
  assert.equal(conviteJaFoiFechado(), true);
});

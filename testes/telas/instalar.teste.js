// O convite para pôr o app na tela do celular: aparece sozinho uma vez, e fechado não volta.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { estado } from '../../app/casca/estado.js';
import { abreApp, define } from '../apoio/pagina.js';

const CONVITE = /Põe o Bloquinho na tela do celular/;

/** Como abrir o app outra vez: a tela esquece que já ofereceu, o aparelho não. */
async function ofereceDeNovo(pagina, vez) {
  const { ofereceInstalar } = await import(`../../app/telas/instalar/acoes.js?vez=${vez}`);
  ofereceInstalar();
  await pagina.passa(1000);
}

test('quem fecha o convite não vê de novo sozinho', async () => {
  const pagina = await abreApp();
  define('navigator', { onLine: true, userAgent: 'Android' });
  await ofereceDeNovo(pagina, 1);
  assert.match(pagina.texto, CONVITE);
  await pagina.toca('fecha-instalar');
  assert.equal(pagina.aparelho.getItem('bloquinho:install-seen'), '1');
  assert.equal(estado.instalarAberto, false);
  await ofereceDeNovo(pagina, 2);
  assert.doesNotMatch(pagina.texto, CONVITE);
});

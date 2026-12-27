import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html } from '../../app/pecas/html.js';

test('o que a pessoa escreveu nunca vira código', () => {
  const nome = `<img src=x onerror="alert('oi')"> & cia`;
  assert.equal(String(html`<b>${nome}</b>`), '<b>&lt;img src=x onerror=&quot;alert(&#39;oi&#39;)&quot;&gt; &amp; cia</b>');
  assert.equal(String(html`<i>${[nome.slice(0, 4)]}</i>`), '<i>&lt;img</i>', 'nem dentro de uma lista');
});

test('html dentro de html entra como está, também em lista', () => {
  assert.equal(String(html`<ul>${['a', 'b'].map((letra) => html`<li>${letra}</li>`)}</ul>`), '<ul><li>a</li><li>b</li></ul>');
});

test('vazio some, zero e falso aparecem', () => {
  assert.equal(String(html`[${null}${undefined}${''}][${0}][${false}]`), '[][0][false]');
});

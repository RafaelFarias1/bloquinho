// O Kilo na forja, a chama e a rede contra os desenhos prontos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { chama } from '../../app/pecas/chama.js';
import { FORJA_APAGADA, forja } from '../../app/pecas/kilo/forja.js';
import { REDE } from '../../app/pecas/kilo/rede.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const CSS = ['app/pecas/kilo/kilo.css', 'app/pecas/kilo/forja.css', 'app/pecas/chama.css'].map(le).join('\n'), CORES = le('app/estilo/cores.css');
const svgs = (tela, moldura = '-30 10 300 250') => [...desenho(tela).matchAll(new RegExp(`<svg[^>]*viewBox="${moldura}"[\\s\\S]*?</svg>`, 'g'))].map(([svg]) => svg);
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d).sort();
/** O desenho tem contas com muitas casas: compara com duas. A etiqueta do svg fica de fora, porque o tamanho dele é do estilo. */
const formas = (svg) => [...String(svg).replace(/^<svg[^>]*>/, '').matchAll(/ (cx|cy|r|rx|ry|x|y|width|height)="([\d.-]+)"/g)].map(([, qual, valor]) => `${qual}${+(+valor).toFixed(2)}`).sort();
const escala = (svg) => String(svg).match(/translate\(202 210\) scale\(([\d.]+)\)/)?.[1];
const nome = (svg) => String(svg).match(/aria-label="([^"]+)"/)[1];

test('os seis tamanhos do fogo são os da folha M-Fogo', () => {
  const doDesenho = svgs('M-Fogo');
  assert.equal(doDesenho.length, 6);
  doDesenho.forEach((svg, i) => {
    const meu = forja(i + 1);
    assert.deepEqual([nome(meu), escala(meu), curvas(meu)], [nome(svg), escala(svg), curvas(svg)]);
    assert.deepEqual(formas(meu), formas(svg), nome(svg));
  });
});

test('o fogo apagado e a rede têm as mesmas partes do desenho', () => {
  for (const [tela, meu] of [['K-FogoApagou', FORJA_APAGADA], ['K-Deload', REDE], ['K-HojeDeload', REDE]]) {
    assert.deepEqual(curvas(meu), curvas(svgs(tela)[0]), tela);
    assert.equal(nome(meu), nome(svgs(tela)[0]));
  }
  assert.deepEqual(curvas(chama(3)), curvas(svgs('K-HojeFogo', '-76 -232 152 236')[0]));
});

test('cada parte se mexe com o movimento do desenho', () => {
  const usados = new Set(['K-Fogo', 'K-FogoApagou', 'K-Deload'].flatMap((tela) => [...svgs(tela)[0].matchAll(/animation: ([\w-]+)/g)].map(([, movimento]) => movimento)));
  assert.ok(usados.size > 8);
  assert.deepEqual([...usados].filter((movimento) => !CSS.includes(`animation:${movimento} `)), []);
  assert.deepEqual([...usados].filter((movimento) => !le('app/estilo/movimento.css').includes(`@keyframes ${movimento}{`)), []);
});

test('toda cor dos desenhos do fogo tem nome', () => {
  const cores = new Set(['M-Fogo', 'K-FogoApagou', 'K-Deload', 'K-FogoSubiu'].flatMap((tela) => [...desenho(tela).matchAll(/(?:fill|stroke|background)[=:] ?"?(#[0-9a-f]{6})/g)].map(([, cor]) => cor)));
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), []);
});

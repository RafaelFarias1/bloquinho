// O Kilo com a barra, os das quatro metas e os papéis contra os desenhos prontos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { barra } from '../../app/pecas/kilo/barra.js';
import { ESPREGUICA } from '../../app/pecas/kilo/espreguica.js';
import { EXIBE } from '../../app/pecas/kilo/exibe.js';
import { TREINA_NO_LUGAR } from '../../app/pecas/kilo/treina.js';
import { TROTA } from '../../app/pecas/kilo/trota.js';
import { CAEM_PAPEIS } from '../../app/pecas/papeis.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const CSS = ['app/pecas/kilo/kilo.css', 'app/pecas/kilo/metas.css'].map(le).join('\n'), CORES = le('app/estilo/cores.css');
const svgs = (tela, moldura) => [...desenho(tela).matchAll(new RegExp(`<svg[^>]*viewBox="${moldura}"[\\s\\S]*?</svg>`, 'g'))].map(([svg]) => svg);
const NAS_METAS = '-30 10 300 250', NA_BARRA = '-75 25 390 235';
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"/g)].map((bola) => bola.slice(1).join()).sort();
const retangulos = (svg) => [...String(svg).matchAll(/x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((um) => um.slice(1).map(Number).join());

test('as quatro metas têm as partes do desenho, na ordem dele', () => {
  const doDesenho = svgs('K-MetaEscolher', NAS_METAS);
  assert.equal(doDesenho.length, 4);
  [TREINA_NO_LUGAR, EXIBE, TROTA, ESPREGUICA].forEach((pose, i) => {
    assert.deepEqual(curvas(pose), curvas(doDesenho[i]), `meta ${i}`);
    assert.deepEqual(bolas(pose), bolas(doDesenho[i]), `meta ${i}`);
    assert.doesNotMatch(String(pose), /k-cai|k-espia/);
  });
});

test('a barra tem as anilhas do desenho, com as que faltam apagadas', () => {
  for (const [tela, anilhas] of [['K-Meta', 5], ['L-Meta', 5], ['K-MetaBatida', 12]]) {
    const [svg] = svgs(tela, NA_BARRA), minha = barra({ anilhas, semanas: 12 });
    assert.deepEqual([curvas(minha), bolas(minha)], [curvas(svg), bolas(svg)], tela);
    assert.deepEqual(retangulos(minha), retangulos(svg), tela);
    assert.equal(String(minha).match(/aria-label="([^"]+)"/)[1], svg.match(/aria-label="([^"]+)"/)[1]);
    assert.equal(String(minha).split('k-falta').length, svg.split('opacity=".55"').length, tela);
    const cores = [...svg.matchAll(/rx="4" fill="(#\w+)"/g)].map(([, cor]) => cor).slice(0, anilhas);
    if (tela !== 'L-Meta') [...String(minha).matchAll(/fill:var\(--([\w-]+)\)/g)].forEach(([, nome], i) => assert.match(CORES, new RegExp(`--${nome}:${cores[i]}`)));
  }
});

test('a barra de qualquer prazo tem uma anilha por semana, e todas cabem nela', () => {
  for (const semanas of [4, 8, 12, 26]) {
    const [ferro, ...anilhas] = retangulos(barra({ anilhas: 1, semanas })).map((um) => um.split(',').map(Number));
    assert.equal(anilhas.length, semanas);
    for (const [x, , largura, altura] of anilhas) assert.ok(x >= ferro[0] && x + largura <= ferro[0] + ferro[2] && largura >= 4 && altura > 0, `${semanas}: ${x}`);
    const deUmLado = anilhas.filter((_, i) => i % 2).map(([x, , largura]) => [x, x + largura]);
    deUmLado.slice(1).forEach(([x], i) => assert.ok(x > deUmLado[i][1], 'uma não fica em cima da outra'));
  }
});

test('cada parte se mexe com o movimento do desenho, e toda cor tem nome', () => {
  const todos = [...svgs('K-MetaEscolher', NAS_METAS), ...svgs('K-Meta', NA_BARRA), ...svgs('K-MetaBatida', NA_BARRA)].join('');
  const usados = [...new Set([...todos.matchAll(/animation: ([a-z][\w-]+)/g)].map(([, nome]) => nome))];
  assert.ok(usados.length > 12);
  assert.deepEqual(usados.filter((nome) => !new RegExp(`animation(-name)?:${nome}[ };]`).test(CSS)), []);
  assert.deepEqual(usados.filter((nome) => !le('app/estilo/movimento.css').includes(`@keyframes ${nome}{`)), []);
  const cores = new Set(['K-HojeMeta', 'K-MetaEscolher', 'K-MetaPlano', 'K-Meta', 'L-Meta', 'K-MetaAnilha', 'K-MetaBatida'].flatMap((tela) => [...desenho(tela).matchAll(/(?:fill|stroke|background)[=:] ?"?(#[0-9a-f]{6})/g)].map(([, cor]) => cor)));
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), []);
});

test('os papéis caem nos lugares do desenho, na festa e na meta batida', () => {
  const meus = [...String(CAEM_PAPEIS).matchAll(/left:(\d+)px;top:(\d+)px;width:(\d+)px;height:(\d+)px/g)].map((um) => um.slice(1).join());
  for (const tela of ['K-MetaAnilha', 'K-MetaBatida']) {
    assert.deepEqual(meus, [...desenho(tela).matchAll(/<span aria-hidden="true" style="position: absolute; left: (\d+)px; top: (\d+)px; width: (\d+)px; height: (\d+)px/g)].map((um) => um.slice(1).join()));
  }
});

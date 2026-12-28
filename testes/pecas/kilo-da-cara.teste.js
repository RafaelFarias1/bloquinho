// As oito caras do Kilo contra os desenhos prontos: as partes, os movimentos, as cores e quem fica parado com menos movimento.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CARAS } from '../../app/pecas/kilo/cara.js';
import { EXIBE_CAINDO } from '../../app/pecas/kilo/exibe.js';
import { TEMAS } from '../../app/pecas/temas.js';
import { contraste } from '../apoio/contraste.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const kilos = (tela) => [...le(`docs/desenho/telas/${tela}.html`).matchAll(/<svg[^>]*viewBox="-30 10 300 250"[\s\S]*?<\/svg>/g)].map(([svg]) => svg);
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" rx?="([\d.]+)"(?: ry="([\d.]+)")?/g)].map((bola) => bola.slice(1).join()).sort();
const DESENHOS = kilos('M-Cara'), QUAIS = ['sede', 'fome', 'sono', 'sede-e-fome', 'sede-e-sono', 'fome-e-sono', 'sede-e-fome-e-sono'];
const CSS = ['kilo', 'dia', 'metas', 'cara'].map((nome) => le(`app/pecas/kilo/${nome}.css`)).join('\n'), CARA = le('app/pecas/kilo/cara.css'), CORES = le('app/estilo/cores.css');

test('cada cara tem as partes do desenho, na ordem dele', () => {
  assert.equal(DESENHOS.length, 8);
  const poses = [[EXIBE_CAINDO, DESENHOS[0]], ...QUAIS.map((qual, i) => [CARAS[qual], DESENHOS[i + 1]]), [CARAS.fome, kilos('K-DiaFome')[0]], [CARAS.sono, kilos('K-DiaCansado')[0]]];
  poses.forEach(([pose, svg], i) => {
    assert.deepEqual([curvas(pose), bolas(pose)], [curvas(svg), bolas(svg)], `cara ${i}`);
    assert.match(String(pose), /class="k-cai"/, 'cai na tela, como as outras da Hoje');
  });
});

test('cada parte se mexe com o movimento do desenho, no mesmo tempo, e toda cor tem nome', () => {
  const todos = DESENHOS.join(''), usados = [...new Set([...todos.matchAll(/animation: ([a-z][\w-]+)/g)].map(([, nome]) => nome))];
  assert.deepEqual(usados.filter((nome) => !new RegExp(`animation:${nome}[ };]`).test(CSS)), []);
  for (const nome of usados.filter((um) => um.startsWith('n-'))) {
    const quadro = (css) => css.split('\n').find((linha) => linha.startsWith(`@keyframes ${nome}{`));
    assert.equal(quadro(le('app/estilo/movimento.css')), quadro(le('docs/desenho/movimento.css')), nome);
  }
  for (const novo of ['n-cima', 'n-pesca', 'n-baba', 'n-ronca', 'n-bambo', 'n-murcha']) assert.match(CARA, new RegExp(`animation:${novo} ${todos.match(new RegExp(`${novo} ([\\d.]+s)`))[1]} `));
  const cores = new Set([...todos.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/g)].map(([, cor]) => cor));
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), []);
});

/** A cor da pele de cada desenho: a do corpo, que é o maior pedaço. */
const pele = (svg) => svg.match(/196 156C196 118 174 76 120 76Z" fill="(#\w+)"/)[1];
test('quanto mais falta, mais pálido ele fica, como no desenho', () => {
  const nomeada = (cor) => CORES.match(new RegExp(`--([\\w-]+):${cor}`))[1];
  const regra = (seletor) => CARA.split('\n').find((linha) => linha.startsWith(`${seletor}{`)).match(/--pele:var\(--([\w-]+)\)/)[1];
  const doApp = { 'com-sede': '.kilo--mal:is(.kilo--com-sede,.kilo--com-fome,.kilo--acabado)', 'sede-e-fome': '.kilo--mal', 'no-limite': '.kilo--mal.kilo--no-limite' };
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((i) => nomeada(pele(DESENHOS[i]))), [1, 1, 1, 2, 2, 2, 3].map((quantas) => regra(Object.values(doApp)[quantas - 1])));
  QUAIS.forEach((qual, i) => assert.ok(String(CARAS[qual]).includes(`class="kilo kilo--mal kilo--${['com-sede', 'com-fome', 'acabado', 'sede-e-fome', 'sede-e-sono', 'fome-e-sono', 'no-limite'][i]}"`)));
});

test('passo 5: nos quatro temas dá para ver com o que ele sonha, e o Floresta tem a cor do desenho', () => {
  const cor = (bloco, nome) => bloco.match(new RegExp(`--${nome}:(#[0-9a-f]{6})`))[1];
  for (const [valor] of TEMAS) {
    const sonho = cor(CORES.slice(CORES.indexOf(`\n[data-theme="${valor}"]{`)), 'sonho');
    for (const nome of ['kilo-suor', 'coxa', 'kilo-luz', 'botao']) assert.ok(contraste(cor(CORES, nome), sonho) >= 2, `${valor}: ${nome}`);
    if (valor === 'dark') assert.ok(DESENHOS[1].includes(`r="31" fill="${sonho}"`));
  }
  for (const nome of ['kilo-murcho', 'kilo-fraco', 'kilo-no-limite']) assert.ok(contraste(cor(CORES, 'kilo-tinta'), cor(CORES, nome)) >= 4.5, `os olhos e a boca em ${nome}`);
});

test('com menos movimento a cara fica parada, e nada dela some', () => {
  assert.match(le('app/estilo/movimento.css'), /@media \(prefers-reduced-motion:reduce\)\{\s*\*,::before,::after\{animation:none!important/);
  assert.doesNotMatch(CARA.replace(/\.k-olheira\{[^}]*\}/, ''), /opacity|visibility|display:none/, 'as partes só ficam transparentes pelo movimento');
});

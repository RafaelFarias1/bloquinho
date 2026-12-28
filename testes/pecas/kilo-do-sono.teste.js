// O Kilo que boceja, o que dorme na cama, o que medita e os de "Como você acordou?", contra os desenhos prontos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { comoAcordou } from '../../app/pecas/como-acordou.js';
import { BOCEJA } from '../../app/pecas/kilo/boceja.js';
import { ESPREGUICA_CAINDO } from '../../app/pecas/kilo/espreguica.js';
import { MEDITA } from '../../app/pecas/kilo/medita.js';
import { NA_CAMA } from '../../app/pecas/kilo/na-cama.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const TELAS = ['K-DiaNoite', 'K-Sono', 'K-Dormindo', 'K-Acordei', 'K-Respira'], desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const CSS = ['pecas/tela.css', 'pecas/balao.css', 'pecas/kilo/kilo.css', 'pecas/kilo/dia.css', 'pecas/kilo/metas.css', 'pecas/kilo/sono.css', 'telas/respirar/tela.css'].map((arquivo) => le(`app/${arquivo}`)).join('\n'), CORES = le('app/estilo/cores.css');
const kilos = (html) => [...String(html).matchAll(/<svg[^>]*viewBox="-30 10 300 250"[\s\S]*?<\/svg>/g)].map(([svg]) => svg);
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d.replace(/\d+\.\d{4,}/g, (n) => +(+n).toFixed(2))).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" rx?="([\d.]+)"/g)].map((bola) => bola.slice(1).join()).sort();
const [BOCEJANDO, NA_CAMA_DO_DESENHO, , MEDITANDO] = kilos(desenho('M-Sono'));

test('cada pose tem as partes do desenho', () => {
  const doAcordei = kilos(desenho('K-Acordei')), respostas = kilos(comoAcordou('x', null));
  const poses = [
    [BOCEJA, BOCEJANDO], [BOCEJA, kilos(desenho('K-DiaNoite'))[0]], [BOCEJA, kilos(desenho('K-Sono'))[0]], [NA_CAMA, NA_CAMA_DO_DESENHO], [NA_CAMA, kilos(desenho('K-Dormindo'))[0]],
    [MEDITA, MEDITANDO], [MEDITA, kilos(desenho('K-Respira'))[0]], [ESPREGUICA_CAINDO, doAcordei[0]], ...respostas.map((pose, i) => [pose, doAcordei[i + 1]]),
  ];
  assert.equal(poses.length, 11);
  poses.forEach(([pose, svg], i) => assert.deepEqual([curvas(pose), bolas(pose)], [curvas(svg), bolas(svg)], `pose ${i}`));
});

test('cada parte se mexe com o movimento do desenho, e toda cor tem nome', () => {
  const usados = [...new Set(TELAS.flatMap((tela) => [...desenho(tela).matchAll(/animation: ([a-z][\w-]+)/g)].map(([, nome]) => nome)))];
  assert.ok(usados.length > 20);
  assert.deepEqual(usados.filter((nome) => !new RegExp(`animation(-name)?:${nome}[ };]`).test(CSS)), []);
  assert.deepEqual(usados.filter((nome) => !le('app/estilo/movimento.css').includes(`@keyframes ${nome}{`)), []);
  const cores = new Set(TELAS.flatMap((tela) => [...desenho(tela).matchAll(/(?:fill|stroke|background)[=:] ?"?(#[0-9a-f]{6})/g)].map(([, cor]) => cor)));
  // o laranja da comida é da tela que ainda não existe
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), ['#ff9d5e']);
});

test('sem movimento, as duas instruções da pausa continuam à vista', () => {
  assert.match(le('app/telas/respirar/tela.css'), /prefers-reduced-motion:reduce\)\{[\s\S]*\.puxa-e-solta span\{position:static/);
});

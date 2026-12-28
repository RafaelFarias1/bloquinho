// O Kilo que bebe, o que boia, o que tem sede e o do dia completo, e a água dos temas, contra os desenhos prontos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BEBE } from '../../app/pecas/kilo/bebe.js';
import { BOIA } from '../../app/pecas/kilo/boia.js';
import { ORGULHO } from '../../app/pecas/kilo/orgulho.js';
import { SEDE } from '../../app/pecas/kilo/sede.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const CSS = ['app/pecas/kilo/kilo.css', 'app/pecas/kilo/dia.css', 'app/telas/agua/tela.css'].map(le).join('\n'), CORES = le('app/estilo/cores.css');
const kilos = (tela) => [...desenho(tela).matchAll(/<svg[^>]*viewBox="-30 10 300 250"[\s\S]*?<\/svg>/g)].map(([svg]) => svg);
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d.replace(/\d+\.\d{4,}/g, (n) => +(+n).toFixed(2))).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"/g)].map((bola) => bola.slice(1).join()).sort();
/** Na folha dos movimentos, a água vem junto com o Kilo que boia. No app ela é a da tela. */
const [BEBENDO, COM_SEDE] = kilos('M-Agua');

test('cada pose tem as partes do desenho', () => {
  const poses = [[BEBE, BEBENDO], [BEBE, kilos('K-DiaManha')[0]], [SEDE, COM_SEDE], [ORGULHO, kilos('K-DiaCompleto')[0]], ...['K-Agua', 'K-AguaMeta', 'N-Agua', 'C-Agua'].map((tela) => [BOIA, kilos(tela)[0]])];
  poses.forEach(([pose, svg], i) => assert.deepEqual([curvas(pose), bolas(pose)], [curvas(svg), bolas(svg)], `pose ${i}`));
});

test('cada parte se mexe com o movimento do desenho, e toda cor tem nome', () => {
  const telas = ['K-DiaManha', 'K-DiaCompleto', 'K-Agua'].map((tela) => kilos(tela)[0]), todos = [BEBENDO, COM_SEDE, ...telas, desenho('K-Agua')].join('');
  const usados = [...new Set([...todos.matchAll(/animation: ([a-z][\w-]+)/g)].map(([, nome]) => nome))].filter((nome) => nome !== 'sobe');
  assert.ok(usados.length > 12);
  assert.deepEqual(usados.filter((nome) => !new RegExp(`animation(-name)?:${nome}[ };]`).test(CSS)), []);
  assert.deepEqual(usados.filter((nome) => !le('app/estilo/movimento.css').includes(`@keyframes ${nome}{`)), []);
  const cores = new Set(['K-DiaManha', 'K-DiaCompleto', 'K-Agua', 'N-Agua', 'C-Agua'].flatMap((tela) => [...desenho(tela).matchAll(/(?:fill|stroke|background)[=:] ?"?(#[0-9a-f]{6})/g)].map(([, cor]) => cor)));
  // o laranja da comida e o lilás do sono são das telas que ainda não existem
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), ['#ff9d5e'].filter((cor) => cores.has(cor)));
});

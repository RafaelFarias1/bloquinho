// O Kilo de cada tema e a tela de escolher contra o desenho K-Temas.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ABRACA } from '../../app/pecas/kilo/abraca.js';
import { ACENA_NO_LUGAR } from '../../app/pecas/kilo/acena.js';
import { JOIA_NO_LUGAR } from '../../app/pecas/kilo/joia.js';
import { DE_OCULOS } from '../../app/pecas/kilo/oculos.js';
import { CELULARES, VAO, alturaDoTexto, estilo, px, sobras } from '../apoio/medidas.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const DESENHO = le('docs/desenho/telas/K-Temas.html'), CSS = le('app/pecas/kilo/kilo.css') + le('app/pecas/kilo/temas.css');
const KILOS = [...DESENHO.matchAll(/<svg[^>]*viewBox="-30 10 300 250"[\s\S]*?<\/svg>/g)].map(([svg]) => svg);
const POSES = [ACENA_NO_LUGAR, JOIA_NO_LUGAR, DE_OCULOS, ABRACA];

const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d.replace(/\d+\.\d{4,}/g, (n) => +(+n).toFixed(2))).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"/g)].map((bola) => bola.slice(1).join()).sort();

test('cada tema tem o Kilo do desenho, com as mesmas partes e os mesmos movimentos', () => {
  assert.equal(KILOS.length, 4);
  KILOS.forEach((svg, i) => {
    assert.deepEqual([curvas(POSES[i]), bolas(POSES[i])], [curvas(svg), bolas(svg)], `quadro ${i + 1}`);
    for (const [, nome] of svg.matchAll(/animation: ([a-z-]+) /g)) assert.match(CSS, new RegExp(`animation(-name)?:${nome}\\b`), nome);
  });
});

test('nos celulares da medida, "Usar este" aparece sem rolar', () => {
  const tela = 'telas/temas/tela.css', medida = (seletor, nome, celular) => px(estilo(tela, seletor, nome), celular);
  for (const [nome, celular] of Object.entries(CELULARES)) {
    const { cima, baixo } = sobras('pecas/tela.css', '.sheet');
    const quadros = 2 * medida('.temas .marca-opcao', 'height', celular) + parseFloat(estilo(tela, '.temas', 'gap'));
    const botao = medida('.tela--temas .botao', 'min-height', celular) + parseFloat(estilo('pecas/botoes.css', '.botao', 'margin-bottom'));
    const pedacos = [parseFloat(estilo('pecas/tela.css', '.topo', 'min-height')), alturaDoTexto(tela, '.tela--temas h1'), quadros, medida('.tela--temas .chave', 'min-height', celular), botao];
    const altura = celular.topo + celular.pe + cima + baixo + VAO * 4 + pedacos.reduce((soma, um) => soma + um, 0);
    assert.ok(altura <= celular.altura, `${nome}: ${altura}`);
  }
});

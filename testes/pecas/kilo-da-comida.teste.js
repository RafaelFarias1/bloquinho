// O Kilo que come, o satisfeito, o que ri, o que cozinha e o que lê, e as cores e os tamanhos das telas da comida, contra os desenhos prontos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { COME } from '../../app/pecas/kilo/come.js';
import { COZINHA } from '../../app/pecas/kilo/cozinha.js';
import { JOIA_NO_LUGAR } from '../../app/pecas/kilo/joia.js';
import { LENDO } from '../../app/pecas/kilo/lendo.js';
import { RI, RI_NO_LUGAR } from '../../app/pecas/kilo/ri.js';
import { SATISFEITO, SATISFEITO_NO_LUGAR } from '../../app/pecas/kilo/satisfeito.js';
import { TEMAS } from '../../app/pecas/temas.js';
import { contraste } from '../apoio/contraste.js';
import { estilo } from '../apoio/medidas.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const TELAS = ['K-Comida', 'K-ComidaFeita', 'K-DietaInicio', 'K-DietaMontar', 'K-DietaPor', 'K-DietaDia', 'K-ComidaDieta', 'K-ComidaOutra'], desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const CSS = ['pecas/tela.css', 'pecas/balao.css', 'pecas/kilo/kilo.css', 'pecas/kilo/comida.css'].map((arquivo) => le(`app/${arquivo}`)).join('\n'), CORES = le('app/estilo/cores.css');
const kilos = (tela) => [...desenho(tela).matchAll(/<svg[^>]*viewBox="-30 10 300 250"[\s\S]*?<\/svg>/g)].map(([svg]) => svg);
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d.replace(/\d+\.\d{4,}/g, (n) => +(+n).toFixed(2))).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" rx?="([\d.]+)"(?: ry="([\d.]+)")?/g)].map((bola) => bola.slice(1).join()).sort();
const palavras = (svg) => [...String(svg).matchAll(/x="([\d.-]+)" y="([\d.-]+)" font-size="(\d+)"/g)].map((palavra) => palavra.slice(1).join()).sort();

test('cada pose tem as partes do desenho', () => {
  const [comendo, caprichei, normal, besteira] = kilos('K-Comida');
  const poses = [
    [COME, comendo], [SATISFEITO_NO_LUGAR, caprichei], [JOIA_NO_LUGAR, normal], [RI_NO_LUGAR, besteira], [COME, kilos('K-ComidaDieta')[0]], [RI, kilos('K-ComidaOutra')[0]],
    [SATISFEITO, kilos('K-ComidaFeita')[0]], [SATISFEITO, kilos('K-DietaDia')[0]], [COZINHA, kilos('K-DietaInicio')[0]], [COZINHA, kilos('K-DietaMontar')[0]], [LENDO, kilos('K-DietaPor')[0]],
  ];
  poses.forEach(([pose, svg], i) => assert.deepEqual([curvas(pose), bolas(pose), palavras(pose)], [curvas(svg), bolas(svg), palavras(svg)], `pose ${i}`));
});

test('cada parte se mexe com o movimento do desenho, e toda cor tem nome', () => {
  const usados = [...new Set(TELAS.flatMap((tela) => [...desenho(tela).matchAll(/animation: ([a-z][\w-]+)/g)].map(([, nome]) => nome)))];
  assert.ok(usados.length > 15);
  assert.deepEqual(usados.filter((nome) => !new RegExp(`animation(-name)?:${nome}[ };]`).test(CSS)), []);
  const movimentos = (css) => Object.fromEntries([...css.matchAll(/@keyframes ([\w-]+)(\{.*\})/g)].map(([, nome, passos]) => [nome, passos])), doApp = movimentos(le('app/estilo/movimento.css')), doDesenho = movimentos(le('docs/desenho/movimento.css'));
  for (const nome of usados.filter((um) => um.startsWith('n-'))) assert.equal(doApp[nome], doDesenho[nome], nome);
  const cores = new Set(TELAS.flatMap((tela) => [...desenho(tela).matchAll(/(?:fill|stroke|background)[=:] ?"?(#[0-9a-f]{6})/g)].map(([, cor]) => cor)));
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), []);
});

test('nos quatro temas, a letra e os ícones da comida são fáceis de ler', () => {
  const cor = (bloco, nome) => bloco.match(new RegExp(`--${nome}:(#[0-9a-f]{6})`))[1], tinta = cor(CORES, 'kilo-tinta');
  assert.equal(cor(CORES, 'comida'), '#ff9d5e');
  assert.ok(contraste(tinta, cor(CORES, 'comida')) >= 4.5, 'o ícone em cima do laranja');
  for (const [valor] of TEMAS) {
    const tema = CORES.slice(CORES.indexOf(`\n[data-theme="${valor}"]{`)).match(/\{[^}]*\}/)[0];
    for (const fundo of ['fundo', 'cartao']) assert.ok(contraste(cor(tema, 'texto'), cor(tema, fundo)) >= 4.5, valor);
    assert.ok(contraste(tinta, cor(tema, 'feito')) >= 4.5, valor);
  }
});

test('nenhum botão da comida é menor que 44 px, e nenhum texto é menor que 17', () => {
  const COMIDA = 'telas/comida/tela.css', DIETA = 'telas/dieta/tela.css';
  for (const [arquivo, seletor, medida] of [
    ['pecas/refeicoes.css', '.refeicoes button', 'height'], ['pecas/respostas.css', '.respostas button', 'height'], [COMIDA, '.alimento', 'min-height'], [COMIDA, '.refeicao', 'min-height'],
    [COMIDA, '.refeicao>button', 'min-height'], ['pecas/botoes.css', '.marca-opcao', 'min-height'], ['pecas/botoes.css', '.redondo--fundo', 'height'],
  ]) assert.ok(parseFloat(estilo(arquivo, seletor, medida)) >= 44, seletor);
  for (const arquivo of [COMIDA, DIETA, 'telas/dieta-inicio/tela.css', 'pecas/refeicoes.css', 'pecas/respostas.css']) {
    for (const [, tamanho] of le(`app/${arquivo}`).matchAll(/font-size:(\d+)px/g)) assert.ok(+tamanho >= 17, arquivo);
  }
});

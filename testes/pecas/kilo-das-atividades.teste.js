// O Kilo de cada atividade e o de cada hábito, e as cores e os tamanhos das telas novas, contra os desenhos prontos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ATIVIDADES, OUTRAS } from '../../app/nucleo/atividades.js';
import { CARAS } from '../../app/nucleo/habitos.js';
import { caraCaindo, caraNoLugar } from '../../app/pecas/cara-do-habito.js';
import { kiloDaTela, kiloDoBotao } from '../../app/pecas/pose-da-atividade.js';
import { TEMAS } from '../../app/pecas/temas.js';
import { contraste } from '../apoio/contraste.js';
import { CELULARES, estilo, px } from '../apoio/medidas.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const TELAS = ['K-Mais', 'K-Correr', 'K-Habito', 'M-Corpo'], desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const CSS = ['pecas/tela.css', 'pecas/balao.css', ...['kilo', 'dia', 'metas', 'temas', 'comida', 'sono', 'atividades'].map((nome) => `pecas/kilo/${nome}.css`)].map((arquivo) => le(`app/${arquivo}`)).join('\n');
const CORES = le('app/estilo/cores.css');
const kilos = (tela) => [...desenho(tela).matchAll(/<svg[^>]*viewBox="-30 10 300 250"[\s\S]*?<\/svg>/g)].map(([svg]) => svg);
/** O contorno do kimono é do app. O desenho escreve 11.7 com muitas casas. */
const limpo = (svg) => String(svg).replace(/<path class="k-contorno[^>]*>/g, '');
const curvas = (svg) => [...limpo(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d.replace(/\d+\.\d{4,}/g, (n) => +(+n).toFixed(2))).sort();
const bolas = (svg) => [...limpo(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" rx?="([\d.]+)"(?: ry="([\d.]+)")?/g)].map((bola) => bola.slice(1).join()).sort();
const caixas = (svg) => [...limpo(svg).matchAll(/<rect [^>]*?x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((caixa) => caixa.slice(1).join()).filter((caixa) => caixa !== '30,172,180,68').sort();
const partes = (svg) => [curvas(svg), bolas(svg), caixas(svg)];

test('as nove atividades têm o Kilo do desenho, na ordem dele', () => {
  const doDesenho = kilos('K-Mais');
  assert.equal(doDesenho.length, 9);
  ATIVIDADES.forEach(([nome], i) => {
    assert.deepEqual(partes(kiloDoBotao(nome)), partes(doDesenho[i]), nome);
    assert.doesNotMatch(String(kiloDoBotao(nome)), /k-cai|k-espia/, nome);
  });
});

test('na tela de cada atividade é o mesmo Kilo, e ele cai. A que tem outro nome ganha um também', () => {
  assert.deepEqual(partes(kiloDaTela('Corrida')), partes(kilos('K-Correr')[0]));
  for (const [nome] of ATIVIDADES.filter(([um]) => um !== 'Jiu-jitsu')) {
    assert.deepEqual(partes(kiloDaTela(nome)), partes(kiloDoBotao(nome)), nome);
    assert.match(String(kiloDaTela(nome)), /k-cai/, nome);
  }
  assert.equal(kiloDaTela('Caminhada'), kiloDaTela('Corrida'));
  for (const nome of [...OUTRAS, 'Vôlei', 'constructor', '']) assert.match(String(kiloDaTela(nome)), /<svg class="kilo/, nome);
});

test('os quatro Kilos do hábito são os do desenho, e a folha dos movimentos tem os mesmos', () => {
  const [grande, ...caras] = kilos('K-Habito');
  assert.deepEqual(partes(caraCaindo('ler')), partes(grande));
  CARAS.forEach(([valor], i) => {
    assert.deepEqual(partes(caraNoLugar(valor)), partes(caras[i]), valor);
    assert.deepEqual(partes(caraCaindo(valor)), partes(caras[i]), valor);
  });
  ['Corrida', 'Bike', 'Natação', 'Corda', 'Dança', 'Futebol'].forEach((nome, i) => assert.deepEqual(partes(kiloDoBotao(nome)), partes(kilos('M-Corpo')[i]), nome));
});

test('cada parte se mexe com o movimento do desenho, e toda cor tem nome', () => {
  const usados = [...new Set(TELAS.flatMap((tela) => [...desenho(tela).matchAll(/animation: ([a-z][\w-]+)/g)].map(([, nome]) => nome)))];
  assert.ok(usados.length > 25);
  assert.deepEqual(usados.filter((nome) => !new RegExp(`animation(-name)?:${nome}[ };]`).test(CSS)), []);
  const movimentos = (css) => Object.fromEntries([...css.matchAll(/@keyframes ([\w-]+)(\{.*\})/g)].map(([, nome, passos]) => [nome, passos])), doApp = movimentos(le('app/estilo/movimento.css')), doDesenho = movimentos(le('docs/desenho/movimento.css'));
  for (const nome of usados.filter((um) => um.startsWith('n-'))) assert.equal(doApp[nome], doDesenho[nome], nome);
  const cores = new Set(TELAS.flatMap((tela) => [...desenho(tela).matchAll(/(?:fill|stroke|background)[=:] ?"?(#[0-9a-f]{6})/g)].map(([, cor]) => cor)));
  assert.deepEqual([...cores].filter((cor) => !CORES.includes(cor)), []);
});

test('nos quatro temas, a letra dos hábitos se lê, marcado ou não, e a bola e o kimono não somem no cartão claro', () => {
  const cor = (bloco, nome) => bloco.match(new RegExp(`--${nome}:([^;]+);`))[1], tinta = cor(CORES, 'kilo-tinta');
  for (const [valor] of TEMAS) {
    const tema = CORES.slice(CORES.indexOf(`\n[data-theme="${valor}"]{`)).match(/\{[^}]*\}/)[0], cartao = cor(tema, 'cartao');
    assert.ok(contraste(cor(tema, 'texto'), cartao) >= 4.5 && contraste(tinta, cor(tema, 'feito')) >= 4.5, valor);
    if (cartao === '#ffffff') assert.ok(contraste(cor(tema, 'kimono-contorno'), cartao) >= 3, `${valor}: o branco em cima do branco`);
  }
  assert.equal(estilo('pecas/kilo/atividades.css', '.k-bola', 'stroke'), 'var(--kimono-contorno)');
  assert.equal(estilo('pecas/kilo/kilo.css', '.atividades .k-contorno', 'stroke'), 'var(--kimono-contorno)');
  assert.ok(contraste(tinta, cor(CORES, 'botao')) >= 4.5, 'o livro em cima do amarelo');
});

test('nenhum botão novo é menor que 44 px, e o Kilo fica do tamanho do desenho no celular dele', () => {
  const ATIVIDADE = 'telas/atividade/tela.css', HABITO = 'telas/habito/tela.css';
  for (const [arquivo, seletor, medida] of [
    ['telas/mais/tela.css', '.atividades button', 'height'], [ATIVIDADE, '.quanto-fez .redondo--fundo', 'height'], [HABITO, '.caras .marca-opcao', 'height'], [HABITO, '.dias-do-habito .marca-opcao', 'height'],
    ['pecas/habito.css', '.habito', 'min-height'], ['telas/cuidados/tela.css', '.abre-o-cuidado', 'min-height'],
  ]) assert.ok(parseFloat(estilo(arquivo, seletor, medida)) >= 44, seletor);
  const doDesenho = CELULARES['celular de 390 por 844'], altura = (arquivo, seletor) => px(estilo(arquivo, seletor, 'height'), doDesenho);
  assert.ok(altura(ATIVIDADE, '.tela--atividade>.kilo') >= 220 && altura(HABITO, '.tela--habito>.kilo') >= 180);
});

test('em 320 e em 360 de largura, os sete dias do hábito cabem numa linha, cada um com 44', () => {
  const [larga, estreita] = le('app/telas/habito/tela.css').match(/\.dias-do-habito\{[^}]*\}/g).map((regra) => regra.match(/gap:(\d+)px;margin-inline:.*100% - (\d+)px/).slice(1).map(Number));
  for (const [celular, [vao, linha]] of [[360, larga], [320, estreita]]) assert.ok(linha <= celular && (linha - 6 * vao) / 7 >= 44, `${celular}`);
});

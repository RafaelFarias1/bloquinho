// O visual do app contra os desenhos prontos: o corpo do Kilo, os movimentos e as cores do claro e do escuro.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ACENA } from '../../app/pecas/kilo/acena.js';
import { APONTA } from '../../app/pecas/kilo/aponta.js';
import { CABECA } from '../../app/pecas/kilo/cabeca.js';
import { DESCANSA } from '../../app/pecas/kilo/descansa.js';
import { DORME } from '../../app/pecas/kilo/dorme.js';
import { EMBALA } from '../../app/pecas/kilo/embala.js';
import { GINGA_ESPIANDO } from '../../app/pecas/kilo/ginga.js';
import { JOIA } from '../../app/pecas/kilo/joia.js';
import { PULA } from '../../app/pecas/kilo/pula.js';
import { TREINA } from '../../app/pecas/kilo/treina.js';
import { estilo } from '../apoio/medidas.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const MOVIMENTOS = le('docs/desenho/movimento.css'), CORES = le('app/estilo/cores.css'), CSS_DO_KILO = le('app/pecas/kilo/kilo.css');

/** O Kilo de um desenho: o primeiro svg com esse nome e essa moldura. */
const kiloDe = (tela, moldura = '-30 10 300 250') => desenho(tela).match(new RegExp(`<svg[^>]*viewBox="${moldura}"[\\s\\S]*?</svg>`))[0];
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d).sort();
/** O contorno do kimono é do app: a ficha pediu depois do desenho. */
const semContorno = (svg) => String(svg).replace(/<path class="k-contorno[^>]*>/g, '');
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" r[x]?="([\d.]+)"/g)].map((bola) => bola.slice(1).join()).sort();

test('cada pose tem as mesmas partes do desenho', () => {
  const poses = { 'K-Hoje': ACENA, 'K-Treino': APONTA, 'K-Descanso': DESCANSA, 'K-Feito': DORME, 'K-Fraco': EMBALA, 'K-Conferir': JOIA, 'K-Fim': PULA, 'K-Serie': TREINA, 'K-Jiu': GINGA_ESPIANDO, 'K-Atividade': APONTA, 'K-Tecnicas': APONTA, 'K-Entrar': ACENA, 'K-Instalar': ACENA, 'K-Historico': JOIA };
  for (const [tela, pose] of Object.entries(poses)) {
    assert.deepEqual(curvas(semContorno(pose)), curvas(kiloDe(tela)), tela);
    assert.deepEqual(bolas(pose), bolas(kiloDe(tela)), tela);
  }
  for (const tela of ['K-Hoje', 'K-Conta']) assert.deepEqual(curvas(CABECA), curvas(kiloDe(tela, '30 8 180 232')), tela);
});

test('no claro, o kimono tem contorno em volta do corpo e das mangas em cima do cartão, e no escuro nada aparece', () => {
  const desenhado = String(GINGA_ESPIANDO), contornos = [...desenhado.matchAll(/<path class="k-contorno[^>]*? d="([^"]+)"/g)].map(([, d]) => d);
  const mangas = [...desenhado.matchAll(/<path class="k-manga" d="([^"]+)"/g)].map(([, d]) => d);
  assert.deepEqual(contornos, [desenhado.match(/<path class="k-pele" d="([^"]+)"/)[1], ...mangas]);
  assert.ok(desenhado.lastIndexOf('k-contorno') < desenhado.indexOf('class="k-pele"'), 'por trás do Kilo');
  const largura = (seletor) => parseFloat(estilo('pecas/kilo/kilo.css', seletor, 'stroke-width'));
  assert.ok(largura('.k-contorno--manga') > largura('.k-manga'));
  assert.equal(estilo('pecas/kilo/kilo.css', '.k-contorno', 'stroke'), null, 'fora do cartão não aparece');
  assert.equal(estilo('pecas/kilo/kilo.css', '.cartao .k-contorno', 'stroke'), 'var(--kimono-contorno)');
  const cores = ['/* O Kilo: as cores que não mudam', '[data-theme="light"]{', ':root:not([data-theme])', '[data-theme="dark"]{']
    .map((comeco) => CORES.slice(CORES.indexOf(comeco)).match(/--kimono-contorno:([^;]+);/)[1]);
  assert.deepEqual(cores, ['#7c8d88', '#7c8d88', 'transparent', 'transparent']);
});

test('cada pose se mexe com os movimentos do desenho', () => {
  const usados = new Set(['K-Hoje', 'K-Treino', 'K-Serie', 'K-Descanso', 'K-Falhou', 'K-Conferir', 'K-Fim', 'K-Fraco', 'K-Feito', 'K-Jiu']
    .flatMap((tela) => [...kiloDe(tela).matchAll(/animation: ([a-z]+)/g)].map(([, nome]) => nome)));
  assert.ok(usados.size > 15);
  assert.deepEqual([...usados].filter((nome) => !new RegExp(`animation(-name)?:${nome}\\b`).test(CSS_DO_KILO)), []);
});

test('os movimentos são os mesmos, com o nome da cor no lugar do número', () => {
  const quadros = (css) => new Map([...css.matchAll(/@keyframes ([\w-]+)(\{.*\})/g)].map(([, nome, corpo]) => [nome, corpo]));
  const doDesenho = quadros(MOVIMENTOS), doApp = quadros(le('app/estilo/movimento.css'));
  const iguais = [...doDesenho].filter(([nome]) => doApp.has(nome));
  assert.ok(iguais.length >= 29, `só ${iguais.length}`);
  for (const [nome, corpo] of iguais) assert.equal(doApp.get(nome).replace('var(--pulso)', 'rgba(255,211,92,.75)').replace('transparent', 'rgba(255,211,92,0)'), corpo);
  assert.match(le('app/estilo/movimento.css'), /prefers-reduced-motion:reduce\)\{\s*\*[^}]*animation:none!important/);
});

/** As cores com nome que valem num bloco do estilo. */
function coresDe(comeco) {
  const bloco = CORES.slice(CORES.indexOf(comeco)).match(/\{[^}]*\}/)[0];
  return Object.fromEntries([...bloco.matchAll(/--([\w-]+):(#[0-9a-f]{6})/g)].map(([, nome, cor]) => [nome, cor]));
}

test('as cores do escuro são as dos desenhos K, e as do claro as dos L', () => {
  const NOMES = ['fundo', 'cartao', 'texto', 'balao', 'no-balao', 'botao-sombra', 'feito', 'sobe', 'trilho', 'festa'];
  const daLetra = (letra) => ['Hoje', 'Serie', 'Descanso', 'Fim'].map((tela) => desenho(`${letra}-${tela}`)).join('');
  const so = (cores) => Object.fromEntries(NOMES.map((nome) => [nome, cores[nome]]));
  const escuro = so(coresDe('[data-theme="dark"]{')), claro = so(coresDe('[data-theme="light"]{'));
  for (const [letra, cores] of [['K', escuro], ['L', claro]]) {
    for (const [nome, cor] of Object.entries(cores)) assert.ok(daLetra(letra).includes(cor), `${nome} ${cor} não está nos desenhos ${letra}`);
    assert.ok(daLetra(letra).includes(`overflow: hidden; background: ${cores.fundo}; color: ${cores.texto}`));
  }
  assert.deepEqual(so(coresDe(':root:not([data-theme])')), escuro, 'o automático no celular escuro');
  assert.deepEqual(so(coresDe('/* O Kilo: as cores que não mudam')), claro, 'o automático no celular claro');
});

test('nenhuma letra das telas do Kilo é menor que 17 px', () => {
  const app = readdirSync(new URL('../../app/', import.meta.url), { recursive: true });
  const tamanhos = app.filter((arquivo) => arquivo.endsWith('.css')).flatMap((arquivo) => [...le(`app/${arquivo}`).matchAll(/font(?:-size)?:[^;}]*?\b(\d+)px/g)].map(([, px]) => +px));
  assert.ok(tamanhos.length > 90);
  assert.deepEqual(tamanhos.filter((px) => px < 17), []);
});

test('nenhum botão das telas é menor que 44 px, nem o dia do calendário', () => {
  const alturas = [
    ['pecas/botoes.css', '.liso', 'min-height'], ['pecas/botoes.css', '.liso--topo', 'min-height'], ['pecas/botoes.css', '.redondo--fundo', 'height'], ['pecas/botoes.css', '.marca-opcao', 'min-height'],
    ['pecas/exercicios.css', '.exercicio-nome', 'min-height'], ['telas/calendario/tela.css', '.dia-do-mes', 'min-width'], ['telas/calendario/tela.css', '.dia-do-mes', 'height'], ['telas/calendario/tela.css', '.pe-da-anotacao .liso', 'min-height'], ['telas/calendario/tela.css', '.vistas button', 'height'], ['telas/calendario/tela.css', '.filtros button', 'height'], ['telas/calendario/tela.css', '.linha-da-semana', 'min-height'],
    ['telas/historico/tela.css', '.ultimos button', 'min-height'], ['pecas/chave.css', '.chave', 'min-height'], ['telas/temas/tela.css', '.tela--temas .chave', 'min-height'], ['telas/entrar/tela.css', '.senha button', 'height'], ['telas/editar/tela.css', '.aberto .liso', 'min-height'],
  ];
  assert.deepEqual(alturas.filter(([arquivo, seletor, medida]) => !(parseFloat(estilo(arquivo, seletor, medida)) >= 44)), []);
});

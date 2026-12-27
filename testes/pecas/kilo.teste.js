// O visual do app contra os desenhos prontos: o corpo do Kilo, os movimentos e as cores do claro e do escuro.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ACENA } from '../../app/pecas/kilo/acena.js';
import { APONTA } from '../../app/pecas/kilo/aponta.js';
import { CABECA } from '../../app/pecas/kilo/cabeca.js';
import { DESCANSA } from '../../app/pecas/kilo/descansa.js';
import { DORME } from '../../app/pecas/kilo/dorme.js';
import { EMBALA } from '../../app/pecas/kilo/embala.js';
import { JOIA } from '../../app/pecas/kilo/joia.js';
import { PULA } from '../../app/pecas/kilo/pula.js';
import { TREINA } from '../../app/pecas/kilo/treina.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const desenho = (tela) => le(`docs/desenho/telas/${tela}.html`);
const MOVIMENTOS = le('docs/desenho/movimento.css'), CORES = le('app/estilo/cores.css'), CSS_DO_KILO = le('app/pecas/kilo/kilo.css');

/** O Kilo de um desenho: o primeiro svg com esse nome e essa moldura. */
const kiloDe = (tela, moldura = '-30 10 300 250') => desenho(tela).match(new RegExp(`<svg[^>]*viewBox="${moldura}"[\\s\\S]*?</svg>`))[0];
const curvas = (svg) => [...String(svg).matchAll(/ d="([^"]+)"/g)].map(([, d]) => d).sort();
const bolas = (svg) => [...String(svg).matchAll(/cx="([\d.-]+)" cy="([\d.-]+)" r[x]?="([\d.]+)"/g)].map((bola) => bola.slice(1).join()).sort();

test('cada pose tem as mesmas partes do desenho', () => {
  const poses = { 'K-Hoje': ACENA, 'K-Treino': APONTA, 'K-Descanso': DESCANSA, 'K-Feito': DORME, 'K-Fraco': EMBALA, 'K-Conferir': JOIA, 'K-Fim': PULA, 'K-Serie': TREINA };
  for (const [tela, pose] of Object.entries(poses)) {
    assert.deepEqual(curvas(pose), curvas(kiloDe(tela)), tela);
    assert.deepEqual(bolas(pose), bolas(kiloDe(tela)), tela);
  }
  assert.deepEqual(curvas(CABECA), curvas(kiloDe('K-Hoje', '30 8 180 232')));
});

test('cada pose se mexe com os movimentos do desenho', () => {
  const usados = new Set(['K-Hoje', 'K-Treino', 'K-Serie', 'K-Descanso', 'K-Falhou', 'K-Conferir', 'K-Fim', 'K-Fraco', 'K-Feito']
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
  assert.deepEqual(so(coresDe(':root:not([data-theme="light"])')), escuro, 'o automático no celular escuro');
  assert.deepEqual(so(coresDe('/* O Kilo: as cores que não mudam')), claro, 'o automático no celular claro');
});

test('nenhuma letra das telas do Kilo é menor que 17 px', () => {
  const arquivos = ['pecas/tela', 'pecas/botoes', 'pecas/balao', 'pecas/folha-do-kilo', 'telas/hoje/tela', 'telas/treino/tela', 'telas/serie/tela', 'telas/fim/tela'];
  const tamanhos = arquivos.flatMap((arquivo) => [...le(`app/${arquivo}.css`).matchAll(/font(?:-size)?:[^;}]*?\b(\d+)px/g)].map(([, px]) => +px));
  assert.ok(tamanhos.length > 40);
  assert.deepEqual(tamanhos.filter((px) => px < 17), []);
});

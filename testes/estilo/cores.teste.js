// Os quatro temas: as cores do desenho, a letra fácil de ler em cada um e o tema certo antes de a página aparecer.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TEMAS } from '../../app/pecas/temas.js';
import { contraste } from '../apoio/contraste.js';
import { estilo } from '../apoio/medidas.js';
import { criaAparelho } from '../apoio/pagina.js';

const le = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8');
const CORES = le('app/estilo/cores.css'), LEIA = le('docs/desenho/LEIA.md');
const VALORES = TEMAS.map(([valor]) => valor);

/** Todas as cores de um bloco do estilo, também as transparentes. */
function coresDe(comeco) {
  const bloco = CORES.slice(CORES.indexOf(comeco)).match(/\{[^}]*\}/)[0];
  return Object.fromEntries([...bloco.matchAll(/--([\w-]+):([^;]+);/g)].map(([, nome, cor]) => [nome, cor]));
}
const doTema = (valor) => coresDe(`\n[data-theme="${valor}"]{`);
const SEMPRE = coresDe('/* O Kilo: as cores que não mudam');

test('o Noite e o Céu têm as cores da tabela do desenho', () => {
  const NOMES = { Fundo: ['fundo'], Cartão: ['cartao'], Trilho: ['trilho'], Texto: ['texto'], 'Balão e texto do balão': ['balao', 'no-balao'], Feito: ['feito'], Sobe: ['sobe'], 'Sombra do botão': ['botao-sombra'] };
  const noite = doTema('noite'), ceu = doTema('ceu');
  for (const [linha, nomes] of Object.entries(NOMES)) {
    const [, daNoite, doCeu] = LEIA.match(new RegExp(`\\| ${linha} \\|([^|]+)\\|([^|]+)\\|`)), cores = (texto) => texto.match(/#[0-9a-f]{6}/g);
    assert.deepEqual([nomes.map((nome) => noite[nome]), nomes.map((nome) => ceu[nome])], [cores(daNoite), cores(doCeu)], linha);
  }
});

test('Hoje, série e descanso do Noite e do Céu usam no desenho as mesmas cores do app', () => {
  for (const [letra, valor] of [['N', 'noite'], ['C', 'ceu']]) {
    const { fundo, cartao, texto, feito, 'botao-sombra': sombra, balao } = doTema(valor);
    for (const tela of ['Hoje', 'Serie', 'Descanso']) {
      const desenho = le(`docs/desenho/telas/${letra}-${tela}.html`);
      assert.ok(desenho.includes(`overflow: hidden; background: ${fundo}; color: ${texto}`), `${letra}-${tela}`);
      for (const cor of [cartao, feito, sombra, balao]) assert.ok(desenho.includes(cor), `${letra}-${tela}: ${cor}`);
    }
    assert.ok(le(`docs/desenho/telas/${letra}-Descanso.html`).includes(`stroke="${doTema(valor).trilho}"`));
  }
});

test('a porcentagem do fim do treino é amarela no Noite, azul escura no Céu e a de sempre nos outros dois', () => {
  assert.deepEqual(['noite', 'ceu', 'dark', 'light'].map((valor) => doTema(valor).festa), [SEMPRE.botao, '#10264a', '#ffd35c', '#10231f']);
  assert.equal(estilo('telas/fim/tela.css', '.placar .subiu', 'color'), 'var(--festa)');
});

test('todo tema diz todas as cores que mudam, e nenhuma fica com a do tema errado', () => {
  const nomes = Object.keys(doTema('light'));
  for (const valor of VALORES) assert.deepEqual(Object.keys(doTema(valor)), nomes, valor);
  assert.match(CORES, /prefers-color-scheme:dark\)\{\s*:root:not\(\[data-theme\]\)\{/, 'o escuro do celular só vale sem tema escolhido');
});

test('a letra é fácil de ler em cima de tudo, nos quatro temas', () => {
  const PARES = [
    ['texto', 'fundo'], ['texto', 'cartao'], ['no-balao', 'balao'], ['sobe', 'cartao'], ['sobe', 'fundo'], ['festa', 'fundo'], ['no-botao', 'botao'],
    ['kilo-tinta', 'feito'], ['kilo-tinta', 'botao'], ['kilo-tinta', 'kilo'], ['kilo-tinta', 'outra'], ['kilo-tinta', 'agua'], ['kilo-tinta', 'comida'], ['kilo-tinta', 'sono'],
  ];
  for (const valor of VALORES) {
    const cores = { ...SEMPRE, ...doTema(valor) };
    for (const [letra, atras] of PARES) assert.ok(contraste(cores[letra], cores[atras]) >= 4.5, `${valor}: ${letra} em ${atras} dá ${contraste(cores[letra], cores[atras]).toFixed(1)}`);
  }
});

test('no anel de cada dia, a parte vazia não se confunde com a cheia nem com o fundo do cartão', () => {
  const distancia = (uma, outra) => Math.hypot(...[1, 3, 5].map((i) => parseInt(uma.slice(i, i + 2), 16) - parseInt(outra.slice(i, i + 2), 16)));
  for (const valor of VALORES) {
    const cores = { ...SEMPRE, ...doTema(valor) };
    for (const cor of ['feito', 'agua', 'comida', 'sono', 'cartao']) assert.ok(distancia(cores.apagado, cores[cor]) > 35, `${valor}: ${cor} a ${distancia(cores.apagado, cores[cor]).toFixed(0)}`);
  }
});

/** O que o script do index.html faz antes de a página aparecer, com o que está guardado no aparelho. */
function abreAPagina(guardado) {
  const raiz = { dataset: {} }, barras = [{ content: 'claro' }, { content: 'escuro' }];
  new Function('localStorage', 'document', le('index.html').match(/<script>([\s\S]*?)<\/script>/)[1])(criaAparelho(guardado), { documentElement: raiz, querySelectorAll: () => barras });
  return { tema: raiz.dataset.theme, barras: barras.map(({ content }) => content) };
}

test('antes de a página aparecer, ela e a barra do celular já têm a cor do tema guardado', () => {
  for (const valor of VALORES) {
    const { fundo } = doTema(valor);
    assert.deepEqual(abreAPagina({ 'bloquinho:theme': valor }), { tema: valor, barras: [fundo, fundo] });
  }
});

test('junto com o celular, sem nada guardado ou com um tema que não existe, quem decide é o celular', () => {
  for (const guardado of [{ 'bloquinho:theme': 'auto' }, {}, { 'bloquinho:theme': 'outro' }]) {
    assert.deepEqual(abreAPagina(guardado), { tema: undefined, barras: ['claro', 'escuro'] });
  }
});

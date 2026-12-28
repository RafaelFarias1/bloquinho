// O que precisa caber na tela Hoje e nas da meta. As contas usam os números do estilo do app: aqui não tem navegador.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CELULARES, DEPOIS_DO_BALAO, VAO, alturaDoBalao, alturaDoTexto, comecoDaTela, comecoDasAbas, estilo, px, sobras } from '../apoio/medidas.js';

const HOJE = 'telas/hoje/tela.css', TELA = 'pecas/tela.css';
const le = (arquivo) => readFileSync(new URL(`../../app/${arquivo}`, import.meta.url), 'utf8');
const n = (arquivo, seletor, nome) => parseFloat(estilo(arquivo, seletor, nome));

test('a fileira de cuidados aparece inteira na tela Hoje, sem rolar', () => {
  const { cima, baixo } = sobras(HOJE, '.destaque'), alturaDoKilo = (celular) => px(estilo(HOJE, '.tela--hoje .kilo:not(.kilo--cabeca)', 'height'), celular);
  const botao = n(HOJE, '.destaque .botao', 'min-height') + n('pecas/botoes.css', '.botao', 'margin-bottom');
  const cartao = cima + alturaDoTexto(HOJE, '.destaque h2') + n(TELA, '.segue', 'min-height') + n(HOJE, '.destaque .segue', 'margin-bottom') + botao + baixo;
  for (const [nome, celular] of Object.entries(CELULARES)) {
    const pedacos = [n(TELA, '.topo', 'min-height'), alturaDoBalao() + DEPOIS_DO_BALAO, alturaDoKilo(celular), cartao, n(HOJE, '.cuidado-do-dia', 'height')];
    const acaba = comecoDaTela(celular) + pedacos.reduce((soma, um) => soma + um, 0) + VAO * (pedacos.length - 1);
    assert.ok(acaba <= comecoDasAbas(celular), `${nome}: a fileira acaba em ${acaba} e as abas começam em ${comecoDasAbas(celular)}`);
  }
  assert.equal(alturaDoKilo(CELULARES['celular de 390 por 844']), 195, 'no celular do desenho, o Kilo tem o tamanho do desenho');
});

test('os cartões da água, da comida e de quem dormiu mal não são mais altos que o do treino', () => {
  const nada = { altura: 844, topo: 0, pe: 0 }, resumo = n(TELA, '.segue', 'min-height') + n(HOJE, '.destaque .segue', 'margin-bottom');
  const [cima, , baixo] = estilo(HOJE, '.destaque p', 'margin').split(' ').map((um) => px(um, nada)), linha = n(HOJE, '.destaque p', 'font-size') * 1.25;
  assert.ok(cima + linha + baixo <= resumo, 'Faltam 2 copos para matar a sede.');
  assert.ok(n(HOJE, '.destaque h2 + .botao', 'margin-top') <= resumo, 'sem dieta, só o título e o botão');
  assert.ok(2 * n(TELA, '.segue', 'font-size') * n(HOJE, '.destaque .segue', 'line-height') <= n(TELA, '.segue', 'min-height'), 'o recado de quem dormiu mal, em duas linhas');
});

const TELA_DE_320 = 320, POR_DENTRO = TELA_DE_320 - 2 * 22;
/** As regras que só valem até tantos px de largura. */
const ate = (arquivo, largura) => le(arquivo).match(new RegExp(`@media \\(max-width:${largura}px\\)\\{([\\s\\S]*?)\\n\\}`))[1];
const daRegra = (regras, seletor, nome) => regras.split('\n').find((linha) => linha.includes(seletor)).match(new RegExp(`[{;]${nome}:([\\d.]+)px`))[1];
/** Uma letra da Fredoka ocupa menos que isto, na média. */
const largura = (texto, letra) => texto.length * letra * 0.58;

test('em 320 de largura, a bolinha do sábado aparece inteira', () => {
  const dia = n(HOJE, '.dia', 'min-width'), bolinha = n(HOJE, '.dia>span', 'width'), semana = Math.max(POR_DENTRO, 7 * dia);
  assert.equal(estilo(HOJE, '.semana', 'margin-inline'), `min(0px,calc((100% - ${7 * dia}px)/2))`, 'a semana cresce igual para os dois lados');
  const comeca = (TELA_DE_320 - semana) / 2, sabado = comeca + 6 * dia + (dia - bolinha) / 2;
  assert.ok(comeca >= 0 && sabado + bolinha <= TELA_DE_320, `vai até ${sabado + bolinha}`);
});

test('em 320 de largura, os botões do alto da tela Hoje cabem numa linha, e o nome dá o lugar a eles', () => {
  assert.match(ate(HOJE, 340), /\.marca>span\{position:absolute/);
  const regras = ate(HOJE, 380), lado = +daRegra(regras, '.liso--topo', 'padding-inline'), letra = +daRegra(regras, '.liso--topo', 'font-size'), vao = +daRegra(regras, '.liso--topo', 'gap');
  const entre = n(TELA, '.topo', 'gap') + +daRegra(regras, '.do-alto{', 'gap'), fogo = n('pecas/chama.css', '.chama', 'width') + vao + largura('52', letra) + 2 * lado;
  for (const meta of [largura('Escolher meta', letra), 24 + vao + largura('26 de 26', letra)]) assert.ok(34 + entre + meta + 2 * lado + fogo <= POR_DENTRO);
});

test('em 320 de largura, os botões do alto das telas da meta cabem sem quebrar palavra', () => {
  assert.match(le(TELA), /:is\(\.do-alto,\.tela--agua,\.tela--meta,\.tela--batida,\.tela--plano,\.tela--escolher\) \.liso--topo\{flex:none;white-space:nowrap\}/);
  const regras = ate(TELA, 380), lado = +daRegra(regras, '.liso--topo', 'padding-inline'), letra = +daRegra(regras, '.liso--topo', 'font-size'), vao = +daRegra(regras, '.liso--topo', 'gap');
  const icone = 1.1 * letra + vao, volta = icone + largura('Hoje', letra) + 2 * lado;
  for (const outro of [icone + largura('Mudar', letra), largura('Encerrar meta', letra), largura('Encerrar mesmo?', letra)]) {
    assert.ok(volta + n(TELA, '.topo', 'gap') + outro + 2 * lado <= POR_DENTRO);
  }
});

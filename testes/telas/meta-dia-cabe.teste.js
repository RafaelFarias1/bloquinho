// O plano e a tela da meta em celular de 320 de largura, e sem rolar no celular do desenho. As contas usam os números do estilo do app: aqui não tem navegador.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DEPOIS_DO_BALAO, VAO, alturaDoBalao, estilo, sobras } from '../apoio/medidas.js';

const PLANO = 'telas/meta-plano/tela.css', META = 'telas/meta/tela.css', TELA = 'pecas/tela.css', LARGURAS = [320, 344, 358, 360, 375, 384, 390, 412], ALTURA = 844;
/** Uma letra da Fredoka ocupa menos que isto, na média. */
const largura = (texto, letra) => texto.length * letra * 0.58;
const px = (texto) => parseFloat(texto.split(' ').at(-1));
/** O que vale numa tela desta largura: o do bloco @media mais estreito que diz algo, ou o de sempre. */
function vale(arquivo, tela, seletor, nome) {
  const css = readFileSync(new URL(`../../app/${arquivo}`, import.meta.url), 'utf8');
  const blocos = [...css.matchAll(/@media \(max-width:(\d+)px\)\{([\s\S]*?)\n\}/g)].filter(([, ate]) => tela <= +ate).sort((a, b) => a[1] - b[1]);
  for (const [, , regras] of blocos) {
    const achado = regras.split('\n').find((linha) => linha.trim().startsWith(`${seletor}{`))?.match(new RegExp(`[{;]${nome}:([^;}]+)`));
    if (achado) return achado[1];
  }
  return estilo(arquivo, seletor, nome);
}
const porDentro = (tela) => Math.min(tela, 480) - 2 * 22;

test('no plano, a maior palavra do nome, os dois botões e o número cabem na linha', () => {
  const NOME = '.plano-da-semana .contador>span:first-child', NUMERO = '.plano-da-semana .contador>span:last-child', ICONE = '.plano-da-semana .cor-do-cuidado';
  const [, direita, , esquerda] = estilo(PLANO, '.plano-da-semana', 'padding').split(' ').map(parseFloat);
  for (const tela of LARGURAS) {
    const de = (seletor, nome) => vale(PLANO, tela, seletor, nome), letra = px(de('.plano-da-semana .contador', 'font-size')), botao = px(de('.plano-da-semana .redondo', 'width'));
    const lugarDoNumero = px(de('.plano-da-semana output', 'min-width')), icone = de(ICONE, 'display') === 'none' ? 0 : px(de(ICONE, 'width')) + px(de(NOME, 'gap'));
    const nome = porDentro(tela) - direita - esquerda - px(de('.plano-da-semana .contador', 'gap')) - 2 * botao - 2 * px(de(NUMERO, 'gap')) - lugarDoNumero - icone;
    assert.ok(nome >= largura('Treinar', letra), `${tela}: sobram ${nome} para o nome`);
    for (const numero of ['16 copos', '11 h 30', '7 dias']) assert.ok(largura(numero, px(de('.plano-da-semana output', 'font-size'))) <= lugarDoNumero + 2, `${tela}: ${numero}`);
    assert.ok(botao >= 44 && letra >= 17, `${tela}: o botão continua fácil de tocar`);
  }
});

test('na tela da meta, o nome e o número cabem numa linha, e sobra lugar para a barra', () => {
  for (const tela of LARGURAS) {
    const de = (seletor, nome) => vale(META, tela, seletor, nome), lado = px(de('.semana-da-meta', 'padding-inline') ?? estilo(META, '.semana-da-meta', 'padding').split(' ')[1]);
    const nome = px(de('.linha-da-meta b', 'width')), numero = Math.max(px(de('.linha-da-meta>span:last-child', 'min-width')), largura('7 de 7', 18));
    const barra = porDentro(tela) - 2 * lado - px(de('.linha-da-meta .cor-do-cuidado', 'width')) - nome - numero - 3 * px(de('.linha-da-meta', 'gap'));
    assert.ok(largura('Comida', px(de('.linha-da-meta b', 'font-size'))) <= nome);
    assert.ok(barra >= 40, `${tela}: sobram ${barra} para a barra`);
  }
});

const n = (arquivo, seletor, nome) => parseFloat(estilo(arquivo, seletor, nome));
const TOPO = 22 + n(TELA, '.topo', 'min-height'), PE = 28, SOMBRA = n('pecas/botoes.css', '.botao', 'margin-bottom');
const doBotao = (arquivo, seletor) => parseFloat(estilo(arquivo, seletor, 'min-height').match(/min\((\d+)/)[1]) + SOMBRA;

test('no celular do desenho, as duas telas aparecem inteiras, sem rolar', () => {
  const quadro = sobras(PLANO, '.plano-da-semana'), linhas = 4 * n(PLANO, '.plano-da-semana .contador', 'min-height') + quadro.cima + quadro.baixo, titulo = n(PLANO, '.tela--plano h1', 'font-size') * n(PLANO, '.tela--plano h1', 'line-height');
  const plano = (kilo, botao, maisBotoes) => TOPO + VAO + alturaDoBalao() + DEPOIS_DO_BALAO + VAO + n(PLANO, '.tela--plano .kilo', 'margin-top') + kilo + VAO + titulo + VAO + linhas + maisBotoes + VAO + botao + PE;
  assert.ok(plano(n(PLANO, '.tela--plano .kilo', '--alto'), doBotao(PLANO, '.tela--plano .botao'), 0) <= ALTURA);
  assert.ok(plano(n(PLANO, '.is-mudando .kilo', '--alto'), doBotao(PLANO, '.is-mudando .botao'), VAO + n('pecas/botoes.css', '.liso', 'min-height')) <= ALTURA);
  const cartao = sobras(META, '.semana-da-meta'), semana = cartao.cima + 25 + n(META, '.semana-da-meta h2', 'margin-bottom') + 4 * n(META, '.linha-da-meta', 'height') + cartao.baixo;
  const [emCima, embaixo] = estilo(META, '.is-andando .kilo', 'margin-block').split(' ').map(parseFloat);
  const meta = TOPO + VAO + emCima + n('pecas/kilo/metas.css', '.kilo--barra', '--alto') + embaixo + VAO + n(META, '.semanas-da-meta b', 'font-size') + 25 + VAO + semana + VAO + doBotao(META, '.is-andando .botao') + PE;
  assert.ok(meta <= ALTURA, `a tela da meta pede ${meta}`);
});

// O passo 6 de "Como testar": "Distância" inteira numa linha, e o número no meio dos dois botões. As contas usam os números do estilo do app: aqui não tem navegador.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { estilo } from '../apoio/medidas.js';
import { abreApp } from '../apoio/pagina.js';

const ATIVIDADE = 'telas/atividade/tela.css', CSS = readFileSync(new URL(`../../app/${ATIVIDADE}`, import.meta.url), 'utf8');
const NOME = '.quanto-fez .contador>span:first-child', DO_NUMERO = '.quanto-fez .contador>span:last-child';
/** Uma letra da Fredoka ocupa menos que isto, na média. */
const largura = (texto, letra) => texto.length * letra * 0.58;
const px = (texto) => parseFloat(texto.split(' ').at(-1));
/** O que vale numa tela desta largura: o do bloco @media mais estreito que diz algo, ou o de sempre. */
function vale(tela, seletor, nome) {
  const blocos = [...CSS.matchAll(/@media \(max-width:(\d+)px\)\{([\s\S]*?)\n\}/g)].filter(([, ate]) => tela <= +ate).sort((a, b) => a[1] - b[1]);
  for (const [, , regras] of blocos) {
    const achado = regras.split('\n').find((linha) => linha.trim().startsWith(`${seletor}{`))?.match(new RegExp(`[{;]${nome}:([^;}]+)`));
    if (achado) return achado[1];
  }
  return estilo(ATIVIDADE, seletor, nome);
}

test('o nome nunca quebra, e em cada celular sobra lugar para ele, os botões e o número', () => {
  assert.deepEqual([estilo(ATIVIDADE, NOME, 'white-space'), estilo(ATIVIDADE, NOME, 'flex')], ['nowrap', 'none']);
  for (const tela of [320, 344, 351, 360, 375, 384, 390, 412]) {
    const lado = px(vale(tela, '.quanto-fez', 'padding-inline') ?? estilo(ATIVIDADE, '.quanto-fez', 'padding')), dentro = Math.min(tela, 480) - 2 * 22 - 2 * lado;
    const nome = largura('Distância', px(vale(tela, '.quanto-fez .contador', 'font-size'))), umaLinhaCada = vale(tela, '.quanto-fez .contador', 'flex-wrap') === 'wrap';
    const botoes = 2 * px(vale(tela, '.quanto-fez .redondo--fundo', 'width')) + 2 * px(vale(tela, DO_NUMERO, 'gap'));
    const sobra = dentro - botoes - (umaLinhaCada ? 0 : nome + px(estilo(ATIVIDADE, '.quanto-fez .contador', 'gap')));
    assert.ok(nome <= dentro);
    assert.ok(sobra >= largura('30 min', px(vale(tela, '.quanto-fez output', 'font-size') ?? '25px')), `${tela}: sobram ${sobra}`);
    assert.ok(px(vale(tela, '.quanto-fez .redondo--fundo', 'width')) >= 44, `${tela}: o botão continua fácil de tocar`);
  }
});

test('o número e a unidade ficam juntos, no meio do mesmo espaço que o tempo tem', () => {
  assert.equal(estilo(ATIVIDADE, '.com-unidade', 'justify-content'), 'center');
  assert.match(CSS, /\.quanto-fez output,\.com-unidade\{flex:1;min-width:0;/);
  assert.match(readFileSync(new URL('../../app/pecas/contador.css', import.meta.url), 'utf8'), /\.contador :is\(output,input\)\{[^}]*text-align:center/);
});

let pagina;
before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });
const campo = () => pagina.acha('distancia');

test('em Correr, Pedalar e Caminhada, o campo tem o tamanho do que está escrito, também enquanto a pessoa escreve', async () => {
  await pagina.toca('nova-atividade');
  for (const nome of ['Corrida', 'Bike', 'Caminhada']) {
    if (nome === 'Caminhada') await pagina.tocaComCalma('fiz-outra-coisa');
    await pagina.tocaComCalma('escolhe-atividade', { v: nome });
    assert.match(pagina.html, /<span><label for="distancia">Distância<\/label><\/span><span><button[^>]*data-d="-1".*?<\/button><label class="com-unidade"><input id="distancia"[^>]*>km<\/label><button[^>]*data-d="1"/, nome);
    assert.equal(campo().atributos.style, 'width:calc(2ch + 4px)', 'vazio, cabe o traço');
    await pagina.tocaComCalma('anda-distancia', { d: 1 });
    assert.equal(campo().atributos.style, 'width:calc(3ch + 4px)');
    await pagina.escreve('distancia-da-atividade', '12,25');
    assert.equal(campo().style.width, 'calc(5ch + 4px)');
    await pagina.toca('sai-da-atividade');
  }
});

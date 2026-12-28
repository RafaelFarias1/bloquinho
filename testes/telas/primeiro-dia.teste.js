// O botão Montar meu treino aparece inteiro no primeiro dia. As contas usam os números do estilo do app.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { desenha } from '../../app/telas/hoje/tela.js';
import { caderno, exercicio } from '../apoio/caderno.js';
import { CELULARES, DEPOIS_DO_BALAO, VAO, alturaDoBalao, alturaDoTexto, comecoDaTela, comecoDasAbas, estilo, px, sobras } from '../apoio/medidas.js';

const HOJE = 'telas/hoje/tela.css', BOTOES = 'pecas/botoes.css';
/** Quantas linhas cada passo ocupa em 390 de largura, com a letra Fredoka. O título cabe em uma. */
const LINHAS_DOS_PASSOS = [1, 2, 2];
const KILO_DE_ANTES = 233;

const alturaDoKilo = (celular) => px(estilo(HOJE, '.primeiro-dia .kilo', 'height') ?? estilo('pecas/kilo/kilo.css', '.kilo', 'height'), celular, { alto: KILO_DE_ANTES });

function alturaDosPassos(celular) {
  const { cima, baixo } = sobras(HOJE, '.primeiro-dia li'), menor = px(estilo(HOJE, '.primeiro-dia li', 'min-height'), celular);
  const alturas = LINHAS_DOS_PASSOS.map((linhas) => Math.max(menor, cima + alturaDoTexto(HOJE, '.primeiro-dia li', linhas) + baixo));
  return alturas.reduce((soma, altura) => soma + altura) + parseFloat(estilo(HOJE, '.primeiro-dia ol', 'gap')) * (alturas.length - 1);
}

/** Onde o botão começa e acaba, com a sombra dele. */
function botao(celular) {
  const antes = [alturaDoBalao() + DEPOIS_DO_BALAO, alturaDoKilo(celular), alturaDoTexto(HOJE, '.primeiro-dia h1'), alturaDosPassos(celular)];
  const comeca = comecoDaTela(celular) + antes.reduce((soma, altura) => soma + altura + VAO, 0);
  return { comeca, acaba: comeca + px(estilo(BOTOES, '.botao--alto', 'min-height'), celular) + parseFloat(estilo(BOTOES, '.botao', 'margin-bottom')) };
}

for (const [nome, celular] of Object.entries(CELULARES)) {
  test(`Montar meu treino aparece inteiro, sem rolar: ${nome}`, () => {
    const { acaba } = botao(celular), abas = comecoDasAbas(celular);
    assert.ok(acaba <= abas, `o botão acaba em ${acaba} e a barra de baixo começa em ${abas}`);
    assert.ok(acaba + VAO >= abas, 'o treino de exemplo só aparece rolando a tela');
  });
}

test('o Kilo encolhe só no primeiro dia, e nunca abaixo da metade', () => {
  for (const celular of Object.values(CELULARES)) {
    const alto = alturaDoKilo(celular);
    assert.ok(alto >= KILO_DE_ANTES / 2 && alto <= KILO_DE_ANTES, `ficou com ${alto}`);
  }
  assert.equal(alturaDoKilo({ altura: 1000, topo: 0, pe: 0 }), KILO_DE_ANTES, 'onde cabe, ele fica do tamanho de sempre');
  assert.equal(estilo(HOJE, '.espera .kilo', '--alto'), String(KILO_DE_ANTES), 'a espera pelos treinos não muda');
});

test('textos, cartões e botão do primeiro dia ficam do mesmo tamanho', () => {
  const tamanhos = [estilo(HOJE, '.primeiro-dia h1', 'font-size'), estilo(HOJE, '.primeiro-dia li', 'font-size'), estilo(HOJE, '.primeiro-dia li', 'min-height'), estilo(BOTOES, '.botao--alto', 'font-size'), estilo(BOTOES, '.botao--alto', 'min-height')];
  assert.deepEqual(tamanhos, ['34px', '21px', '76px', '34px', 'min(108px,13dvh)']);
});

test('as peças vêm na ordem da conta, com a fileira de cuidados logo abaixo do botão e o treino de exemplo depois dela', () => {
  const meu = caderno({ workouts: [{ id: 'exemplo', name: 'Treino A', example: true, exercises: [exercicio()] }] });
  const pagina = String(desenha({ caderno: meu, chegada: 'pronta', agora: new Date(2026, 9, 24, 15).getTime() }));
  assert.match(pagina, /class="tela primeiro-dia">\s*<p class="balao">.*?<\/p><svg class="kilo[\s\S]*?<\/svg>\s*<h1[^>]*>[^<]*<\/h1>\s*<ol>.*?<\/ol>\s*<button class="botao botao--alto[^>]*>Montar meu treino<\/button>\s*<div class="fileira entra"[\s\S]*?<\/div>\s*<button[^>]*>Ver o treino de exemplo<\/button>\s*<\/section>/);
});

// O passo 1 de "Como testar": os oito endereços abrem no ponto certo a qualquer hora, com a cara, a fala e o botão grande de cada um.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aguaDaHistoria, cadernoDaHistoria, comidaDaHistoria, sonoDaHistoria } from '../../app/dados/historias.js';
import { desenha } from '../../app/telas/hoje/tela.js';
import { noutroApp } from '../apoio/outro-app.js';

const TREINO = 'Peito e ombro', AGUA = 'Hora da água Faltam 2 copos para matar a sede. Bebi!', LANCHE = 'Hora do lanche Comi!';
/** endereço: [pose, fala, o cartão com o botão grande]. */
const ENDERECOS = {
  'cara-forte': ['exibe', 'Hoje é dia de peito e ombro. Bora?', `${TREINO} Treino A, 5 exercícios Bora!`],
  'cara-sede': ['com-sede', 'Que sede… me dá um copo?', AGUA],
  'cara-fome': ['com-fome', 'Minha barriga tá roncando!', 'Hora do lanche Iogurte, aveia, maçã e castanhas Comi!'],
  'cara-sono': ['acabado', 'Dormi mal. Tô só o pó.', `${TREINO} Dormiu 5 h. Se pesar, vai de leve. Bora!`],
  'cara-sede-fome': ['sede-e-fome', 'Tô seco e com fome…', AGUA],
  'cara-sede-sono': ['sede-e-sono', 'Seco e sem dormir. Ai.', AGUA],
  'cara-fome-sono': ['fome-e-sono', 'Fome e sono, tudo junto…', LANCHE],
  'cara-tudo': ['no-limite', 'Socorro! Cuida de mim?', AGUA],
};
const HORAS = [[0, 4], [5], [9], [13], [19, 10], [23, 50]];

for (const [endereco, [pose, fala, cartao]] of Object.entries(ENDERECOS)) {
  test(`?demo=${endereco} mostra a cara, a fala e o botão grande certos a qualquer hora`, () => {
    for (const dia of [20, 24, 25]) for (const hora of HORAS) {
      const agora = new Date(2026, 9, dia, ...hora).getTime();
      const caderno = { ...cadernoDaHistoria(endereco, agora), cuidados: aguaDaHistoria(endereco, agora).dias, comidas: comidaDaHistoria(endereco, agora).comidas, sonos: sonoDaHistoria(endereco, agora).sonos, marcas: {} };
      const pagina = String(desenha({ caderno, chegada: 'pronta', agora })), texto = pagina.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      assert.ok(texto.includes(`${fala} ${cartao} Água`), `dia ${dia}, ${hora}: ${texto}`);
      assert.ok(pagina.includes(`kilo--${pose}"`), `dia ${dia}, ${hora}: falta a cara ${pose}`);
      assert.equal(pagina.match(/class="botao/g).length, 1, 'um botão grande só');
    }
  });
}

test('eles abrem pelo endereço, também perto da meia-noite', () => {
  assert.match(noutroApp('?demo=cara-tudo', '23, 50', [])[0], /Socorro! Cuida de mim\? Hora da água .* O treino de hoje é Dormiu 5 h\. Se pesar, vai de leve\. Peito e ombro/);
  assert.match(noutroApp('?demo=cara-sono', '0, 4', [])[0], /Dormiu 5 h\. Se pesar, vai de leve\. Bora!/);
});

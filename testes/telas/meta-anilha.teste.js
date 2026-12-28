// Passo 2 de "Como testar": a um treino de ganhar uma anilha.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { AGORA } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);

async function anotaTudo() {
  await pagina.toca('comeca-treino');
  while (pagina.tem('so-anotar')) {
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
}

before(async () => { pagina = await abreApp({ busca: '?demo=meta-anilha', agora: AGORA }); });

test('Hoje e a tela da meta mostram as mesmas anilhas', async () => {
  mostra('Kilo 4 de 12 7 Hoje é dia de');
  await pagina.toca('abre-meta');
  mostra('4 de 12 semanas Ficar forte até dezembro Esta semana Treino 2 de 3 Água 0 de 7 Falta 1 treino. Bora!');
  assert.ok(pagina.html.includes('style="width:67%"'));
});

test('no fim do treino vem só a festa da anilha', async () => {
  await anotaTudo();
  mostra('Fechar o treino');
  await pagina.tocaComCalma('fecha-resultado');
  mostra('Mais uma anilha pronta! 8 semanas seguidas Ela vai para a sua barra. Pôr na barra');
  naoMostra('Seu fogo');
  naoMostra('Continuar');
});

test('Pôr na barra abre a tela da meta com a anilha nova', async () => {
  await pagina.toca('poe-na-barra');
  mostra('5 de 12 semanas Ficar forte até dezembro Esta semana Treino 3 de 3 Água 0 de 7 Bora treinar');
  assert.ok(pagina.html.includes('Kilo com a barra da meta: 5 de 12 anilhas'));
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 5 de 12 8', 'Feito! Agora descansa.');
});

test('com a semana já batida, o número novo de treinos espera o domingo', async () => {
  await pagina.toca('abre-meta');
  await pagina.toca('muda-meta');
  await pagina.toca('anda-meta', { d: 1 });
  mostra('Treinar 4 dias O número novo começa no domingo. Água por dia 8 copos');
  await pagina.toca('fecha-plano');
  mostra('5 de 12 semanas', 'Esta semana Treino 3 de 3');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-fogo');
  mostra('Treinos por semana 4');
});

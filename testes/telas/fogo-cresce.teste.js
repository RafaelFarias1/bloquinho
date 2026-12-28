// Passo 1 de "Como testar": o fogo a um treino de crescer, a festa depois do fim do treino e a meta na tela do fogo.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);
const ajustes = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-fogo-cresce')).settings;

async function anotaTudo() {
  await pagina.toca('comeca-treino');
  while (pagina.tem('so-anotar')) {
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
}

before(async () => { pagina = await abreApp({ busca: '?demo=fogo-cresce', agora: new Date(2026, 9, 28, 19, 30).getTime() }); });

test('o número com o fogo fica no alto de Hoje, e tocar nele abre a tela do fogo', async () => {
  mostra('Kilo Escolher meta 7 D S T Q Q S S Hoje é dia de pernas. Bora?');
  naoMostra('na semana');
  assert.ok(pagina.html.includes('aria-label="Fogo aceso, 7 semanas seguidas"'));
  await pagina.toca('abre-fogo');
  mostra('Treino Recorde: 7 7 semanas Mais 1 e o fogo cresce. Treinos desta semana 2 de 3 Treinos por semana 3 Bora treinar');
  assert.ok(pagina.html.includes('Kilo na forja: Brasa'));
  naoMostra('Voltar ao treino normal');
});

test('a meta muda na tela do fogo, de 1 a 7', async () => {
  await pagina.toca('anda-meta', { d: 1 });
  mostra('Treinos desta semana 2 de 4 Treinos por semana 4');
  await pagina.toca('anda-meta', { d: -1 });
  mostra('2 de 3 Treinos por semana 3');
  assert.deepEqual(ajustes().metas, { '2026-10-25': 3 });
});

test('depois da tela de fim do treino vem a festa, com o texto de quem cresceu', async () => {
  await anotaTudo();
  naoMostra('Seu fogo cresceu!');
  mostra('Fechar o treino');
  await pagina.tocaComCalma('fecha-resultado');
  mostra('Mais uma anilha pronta! 8 semanas seguidas Seu fogo cresceu! Continuar');
  assert.ok(pagina.html.includes('Kilo na forja: Fogo alto'));
  await pagina.toca('volta-para-hoje');
  mostra('Kilo Escolher meta 8', 'Feito! Agora descansa.');
});

test('a festa é uma só por semana: nem ver o resultado nem treinar de novo repetem', async () => {
  await pagina.toca('ver-resultado');
  await pagina.toca('fecha-resultado');
  mostra('Feito! Agora descansa.');
  await pagina.toca('abre-treino');
  await anotaTudo();
  await pagina.tocaComCalma('fecha-resultado');
  mostra('Kilo Escolher meta 8', 'Feito! Agora descansa.');
});

test('subir a meta depois de bater só vale no domingo', async () => {
  await pagina.toca('abre-fogo');
  await pagina.toca('anda-meta', { d: 1 });
  await pagina.toca('anda-meta', { d: 1 });
  mostra('8 semanas', '4 de 3 Treinos por semana 5 A meta nova começa no domingo.');
  await pagina.toca('anda-meta', { d: -1 });
  await pagina.toca('anda-meta', { d: -1 });
  mostra('4 de 3 Treinos por semana 3');
  naoMostra('começa no domingo');
});

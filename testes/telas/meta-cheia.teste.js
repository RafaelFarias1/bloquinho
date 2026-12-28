// Passo 3 de "Como testar": a um treino de encher a barra.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { AGORA } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);
const ajustes = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-meta-cheia')).settings;

async function anotaTudo() {
  await pagina.toca('comeca-treino');
  while (pagina.tem('so-anotar')) {
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
}

before(async () => { pagina = await abreApp({ busca: '?demo=meta-cheia', agora: AGORA }); });

test('com a última anilha, Pôr na barra abre a tela Meta batida', async () => {
  mostra('Kilo 11 de 12 11 Hoje é dia de');
  await anotaTudo();
  await pagina.tocaComCalma('fecha-resultado');
  mostra('12 semanas seguidas Ela vai para a sua barra. Pôr na barra');
  await pagina.toca('poe-na-barra');
  mostra('Hoje Encerrar meta A barra encheu! Meta batida!', 'Treinos em 3 meses 36 Maior fogo 12 semanas Nova meta Continuar com essa');
  assert.ok(pagina.html.includes('Kilo com a barra da meta: 12 de 12 anilhas'));
  const { exercicio } = ajustes().metaComPrazo.batida;
  assert.ok(exercicio.para > exercicio.de);
  mostra(`${exercicio.nome} ${exercicio.de} ${exercicio.para} kg`.replaceAll('.', ','));
});

test('sair sem escolher deixa a barra cheia em Hoje, e tocar nela abre de novo', async () => {
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 12 de 12 12 Feito! Agora descansa.');
  await pagina.toca('abre-meta');
  mostra('Meta batida!');
});

test('os números ficam como no dia em que a barra encheu', async () => {
  const antes = ajustes().metaComPrazo.batida;
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-treino', { w: 'wA' });
  await anotaTudo();
  await pagina.tocaComCalma('fecha-resultado');
  mostra('Kilo 12 de 12 12');
  await pagina.toca('abre-meta');
  mostra('Treinos em 3 meses 36');
  assert.deepEqual(ajustes().metaComPrazo.batida, antes);
});

test('Nova meta só troca a antiga quando a pessoa confirma', async () => {
  await pagina.toca('escolhe-meta');
  mostra('Qual é a sua meta?', 'Começa no domingo e vai até janeiro. São 12 semanas.');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 12 de 12');
});

test('Continuar com essa começa uma barra vazia no domingo, e esta semana não conta de novo', async () => {
  await pagina.toca('abre-meta');
  await pagina.toca('continua-com-essa');
  mostra('0 de 12 semanas Ficar forte até janeiro Esta semana 4 de 3 Até agora 0 de 36 treinos A barra começa no domingo. Bora treinar');
  assert.equal(ajustes().metaComPrazo.desde, '2026-11-01');
});

test('encerrar e escolher outra também não conta esta semana de novo', async () => {
  await pagina.toca('muda-meta');
  await pagina.toca('encerra-meta');
  mostra('Fechado!');
  await pagina.toca('encerra-meta');
  assert.equal(ajustes().metaComPrazo, null);
  mostra('Kilo Escolher meta 12');
  await pagina.toca('escolhe-meta');
  await pagina.toca('monta-plano');
  await pagina.toca('fecha-plano');
  mostra('0 de 12 semanas', 'A barra começa no domingo.');
});

test('no domingo a barra nova começa a contar', async () => {
  await pagina.passa(4 * 864e5);
  await pagina.toca('volta-para-hoje');
  await pagina.toca('adia-deload');
  await pagina.toca('abre-meta');
  mostra('0 de 12 semanas', 'Esta semana 0 de 3');
  naoMostra('A barra começa no domingo.');
});

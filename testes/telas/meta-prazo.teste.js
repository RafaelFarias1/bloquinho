// Passo 4 de "Como testar": o prazo acabou com a barra incompleta.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { AGORA } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);
const guardada = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-meta-prazo')).settings.metaComPrazo;

async function anotaTudo() {
  await pagina.toca('comeca-treino');
  while (pagina.tem('so-anotar')) {
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
}

before(async () => { pagina = await abreApp({ busca: '?demo=meta-prazo', agora: AGORA }); });

test('a tela aparece sozinha, com as anilhas e os dois botões', () => {
  mostra('Você pôs 9 de 12 anilhas!', 'Continuar até encher Nova meta');
  assert.ok(pagina.html.includes('Kilo com a barra da meta: 9 de 12 anilhas'));
});

test('sair sem escolher vale como continuar, e a pergunta não volta', async () => {
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 9 de 12 3 Hoje é dia de');
  assert.equal(guardada().semData, true);
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Kilo 9 de 12');
});

test('sem data, aparece até encher a barra e só o número de treinos', async () => {
  await pagina.toca('abre-meta');
  mostra('9 de 12 semanas Ficar forte até encher a barra', 'Até agora 30 treinos Faltam 3 treinos. Bora!');
  await pagina.toca('muda-meta');
  mostra('Ficar forte, sem data', 'Treinos até encher a barra 12 semanas, 12 anilhas');
  await pagina.toca('troca-meta');
  mostra('Em quanto tempo? 6 meses Vai até encher a barra. São 12 anilhas.');
  assert.equal(pagina.tem('escolhe-prazo', { v: 12 }), false, 'os que já acabaram não aparecem');
  await pagina.toca('abre-meta');
});

test('com um treino por semana, três semanas enchem a barra, e a conta diz quanto demorou', async () => {
  await pagina.toca('muda-meta');
  for (const _ of [1, 2]) await pagina.toca('anda-meta', { d: -1 });
  await pagina.toca('abre-meta');
  for (let semana = 0; semana < 3; semana++) {
    await anotaTudo();
    await pagina.tocaComCalma('fecha-resultado');
    mostra(`${4 + semana} semanas seguidas Ela vai para a sua barra.`);
    await pagina.toca('poe-na-barra');
    if (semana < 2) mostra(`${10 + semana} de 12 semanas Ficar forte até encher a barra`);
    if (semana < 2) await pagina.passa(7 * 864e5);
  }
  mostra('Meta batida!', 'Treinos em 15 semanas 33 Maior fogo 6 semanas');
});

test('Encerrar meta pede um segundo toque e também funciona aqui', async () => {
  await pagina.toca('encerra-meta');
  mostra('Meta batida!');
  await pagina.toca('encerra-meta');
  assert.equal(pagina.aviso, 'Meta encerrada. Seus treinos e o fogo continuam.');
  assert.equal(guardada(), null);
  mostra('Escolher meta 6');
});

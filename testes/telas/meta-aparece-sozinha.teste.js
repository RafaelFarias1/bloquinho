// O que aparece sozinho em Hoje: a meta batida que a pessoa não viu, e o prazo acabado depois do fogo apagado.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { somaSemanas } from '../../app/nucleo/calendario.js';
import { montaMeta } from '../../app/nucleo/meta-com-prazo.js';
import { mudaAjustes } from '../../app/dados/caderno.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA, ESTA_SEMANA, semanas } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
/** Uma meta de 1 mês criada há tantas semanas. */
const metaHa = (atras) => montaMeta({ id: `ha-${atras}`, tipo: 'forte', semanas: 4, criadaEm: somaSemanas(ESTA_SEMANA, -atras) });

before(async () => {
  const { workouts, logs, sessions, settings } = semanas([3, 3, 3, 3, 1, 0], { metaComPrazo: metaHa(4) });
  pagina = await abreApp({ busca: '?demo', agora: AGORA, guardado: { 'bloquinho:u:demo': JSON.stringify({ workouts, logs, sessions, settings }) } });
});

test('com o fogo apagado e o prazo acabado, a tela do fogo vem antes', async () => {
  mostra('Esfriou. Bora bater ferro?');
  await pagina.toca('volta-para-hoje');
  mostra('Você pôs 3 de 4 anilhas!');
  await pagina.toca('continua-ate-encher');
  mostra('3 de 4 semanas Ficar forte até encher a barra');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 3 de 4 0 Hoje é dia de');
});

test('quem fechou o app antes de ver a barra cheia vê a Meta batida ao abrir, uma vez só', async () => {
  mudaAjustes({ metaComPrazo: metaHa(5) });
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Meta batida! Treinos em 1 mês 12 Maior fogo 4 semanas');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 4 de 4 0 Hoje é dia de');
});

test('Nova meta na barra cheia de semanas atrás conta desde esta semana', async () => {
  await pagina.toca('abre-meta');
  await pagina.toca('escolhe-meta');
  mostra('Vai até janeiro. São 12 semanas.');
});

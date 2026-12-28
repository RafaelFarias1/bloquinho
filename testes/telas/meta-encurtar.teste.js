// Um prazo menor e menos treinos por semana, mudados juntos, podem encher a barra no Fechado!.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { somaSemanas } from '../../app/nucleo/calendario.js';
import { montaMeta } from '../../app/nucleo/meta-com-prazo.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA, ESTA_SEMANA, semanas } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const guardada = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo')).settings.metaComPrazo;

before(async () => {
  const metaComPrazo = montaMeta({ id: 'm1', tipo: 'forte', semanas: 12, criadaEm: somaSemanas(ESTA_SEMANA, -3) });
  const { workouts, logs, sessions, settings } = semanas([3, 3, 3, 2], { metaComPrazo });
  pagina = await abreApp({ busca: '?demo', agora: AGORA, guardado: { 'bloquinho:u:demo': JSON.stringify({ workouts, logs, sessions, settings }) } });
});

test('a última anilha entra ao mudar o prazo: o Fechado! abre a Meta batida na hora', async () => {
  mostra('Kilo 3 de 12');
  await pagina.toca('abre-meta');
  await pagina.toca('muda-meta');
  await pagina.toca('troca-meta');
  await pagina.toca('escolhe-prazo', { v: 4 });
  await pagina.toca('monta-plano');
  await pagina.toca('anda-meta', { d: -1 });
  assert.equal(guardada().batida, null, 'antes do Fechado! a barra ainda é a de 12');
  await pagina.toca('fecha-plano');
  mostra('Meta batida! Treinos em 1 mês 11 Maior fogo 4 semanas');
  assert.equal(guardada().batida.semana, ESTA_SEMANA);
});

test('ela aparece uma vez só, e a barra cheia fica em Hoje', async () => {
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 4 de 4 4 Hoje é dia de');
});

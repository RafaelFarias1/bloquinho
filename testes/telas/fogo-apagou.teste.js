// Passo 4 de "Como testar": o fogo que acabou de apagar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { desenha as desenhaFogo } from '../../app/telas/fogo/tela.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA, semanas } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const texto = (tela) => String(tela).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

before(async () => { pagina = await abreApp({ busca: '?demo=fogo-apagou', agora: AGORA }); });

test('a tela aparece sozinha uma vez', async () => {
  mostra('Hoje Recorde: 8 Esfriou. Bora bater ferro? O fogo volta do zero Treine 3 vezes nesta semana e ele acende de novo.', 'Acender');
  assert.ok(pagina.html.includes('Kilo na forja: Apagado'));
  await pagina.toca('volta-para-hoje');
  mostra('Kilo Escolher meta 0 Hoje é dia de', 'Bora!');
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Bora!');
});

test('tocar no 0 abre a mesma tela, e dá para mudar a meta', async () => {
  assert.ok(pagina.html.includes('aria-label="Fogo apagado"'));
  await pagina.toca('abre-fogo');
  mostra('Esfriou. Bora bater ferro?', 'Treinos por semana 3');
  await pagina.toca('anda-meta', { d: -1 });
  mostra('Treine 2 vezes nesta semana', 'Treinos por semana 2');
  await pagina.toca('comeca-treino');
  mostra('Terminei!');
});

test('quem nunca teve fogo vê o mesmo desenho com o convite', () => {
  const nunca = texto(desenhaFogo({ caderno: semanas([1, 2]), agora: AGORA }));
  assert.match(nunca, /Hoje Bora acender o fogo\? Treine mais 1 vez nesta semana e ele acende\. .*Treinos por semana 3/);
  assert.doesNotMatch(nunca, /Recorde|Esfriou|do zero/);
  const semTreino = desenhaFogo({ caderno: { ...semanas([]), workouts: [] }, agora: AGORA });
  assert.match(texto(semTreino), /Montar meu treino/);
});

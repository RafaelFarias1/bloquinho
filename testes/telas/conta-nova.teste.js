// Passo 5 de "Como testar": a demonstração de conta nova, do oi do Kilo ao fim do primeiro treino.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

const DE_OUTROS = { 'bloquinho:u:pessoa-1': '{"workouts":[],"logs":[],"sessions":[],"settings":{}}', 'bloquinho:u:demo': '{"workouts":[],"logs":[],"sessions":[],"settings":{"seeded":true}}', 'bloquinho:v1': '{"seeded":true,"workouts":[]}' };
/** O que uma visita anterior a esta demonstração deixou. */
const DE_ANTES = { 'bloquinho:u:demo-conta-nova': '{"workouts":[{"id":"velho","name":"Velho","exercises":[]}],"logs":[],"sessions":[],"settings":{"seeded":true}}' };
let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const caderno = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-conta-nova'));

before(async () => { pagina = await abreApp({ busca: '?demo=conta-nova', guardado: { ...DE_OUTROS, ...DE_ANTES } }); });

test('começa sempre como conta nova, só com o treino de exemplo', () => {
  mostra('Oi! Eu sou o Kilo. Vou treinar com você.', 'Montar meu treino Água 0 de 8 Comida 0 de 4 Sono 0 h Mais Fiz algo Ver o treino de exemplo');
  assert.deepEqual(caderno().workouts.map(({ name, example }) => [name, example]), [['Treino A', true]]);
});

test('ver o exemplo e voltar não tira o primeiro dia', async () => {
  await pagina.toca('abre-treino');
  mostra('Treino A exemplo', 'Ainda não feito.', 'Começar');
  await pagina.toca('volta-para-hoje');
  mostra('Oi! Eu sou o Kilo.');
});

test('com o treino montado, aparece Hoje com o dele em destaque e o exemplo no fim, com etiqueta', async () => {
  await pagina.toca('novo-treino');
  await pagina.escreve('nome-do-treino', 'Braço');
  await pagina.escreve('nome-do-exercicio', 'Rosca');
  await pagina.toca('novo-exercicio');
  await pagina.escreve('nome-do-exercicio', 'Tríceps');
  await pagina.toca('edicao-pronta');
  await pagina.toca('volta-para-hoje');
  mostra('Hoje é dia de braço. Bora? Braço 2 exercícios Bora! Água', 'Treino A exemplo Novo treino');
});

test('na primeira vez, o preparo pede a carga antes da série', async () => {
  await pagina.toca('comeca-treino');
  mostra('Rosca Primeira vez: escolhe uma carga', 'Começar Só anotar');
  await pagina.escreve('carga', '10');
  await pagina.toca('muda-carga', { d: '2.5' });
  await pagina.tocaComCalma('comeca-serie');
  mostra('Rosca 12,5 kg 10 reps Série 1 de 3');
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  mostra('2 de 2', 'Tríceps Primeira vez');
});

test('o fim do primeiro treino é calmo e diz que vai comparar na próxima vez', async () => {
  await pagina.tocaComCalma('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  mostra('Mandou bem! Na próxima vez eu comparo com este. Treino feito!', 'Rosca 12,5');
  assert.doesNotMatch(pagina.html, /class="confete"/);
  assert.equal(pagina.tem('abre-motivo'), false);
  await pagina.tocaComCalma('fecha-resultado');
  mostra('Feito! Agora descansa. z Z Braço 1ª vez', 'O próximo é Braço');
});

test('repetir igual também é uma tela calma', async () => {
  await pagina.toca('abre-treino');
  await pagina.toca('comeca-treino');
  await pagina.toca('abre-carga');
  await pagina.escreve('carga', '12,5');
  await pagina.toca('fecha-pergunta');
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  await pagina.tocaComCalma('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  mostra('Treino feito! Igual ao treino de 24/10');
  assert.doesNotMatch(pagina.html, /class="confete"/);
  assert.equal(pagina.tem('abre-motivo'), false);
  await pagina.tocaComCalma('fecha-resultado');
});

test('o exemplo se apaga na edição, e o que é dos outros continua igual', async () => {
  await pagina.toca('abre-treino', { w: caderno().workouts[0].id });
  await pagina.toca('edita-treino');
  await pagina.toca('apaga-treino');
  await pagina.toca('apaga-treino');
  assert.equal(pagina.aviso, 'Treino apagado.');
  assert.deepEqual(caderno().workouts.map(({ name }) => name), ['Braço']);
  for (const [nome, valor] of Object.entries(DE_OUTROS)) assert.equal(pagina.aparelho.getItem(nome), valor);
});

// Os passos 3 e 4 de "Como testar", na demonstração em que faltou o "Acordei!".
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
/** O total muda sem redesenhar a folha, então ele se lê no próprio lugar. */
const resultado = () => String(pagina.acha('resultado-do-sono').innerHTML).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const valor = (id) => pagina.html.match(new RegExp(`id="${id}"[^>]*value="([^"]*)"`))[1];

before(async () => { pagina = await abreApp({ busca: '?demo=sono-faltou' }); });

test('passo 3: pergunta a hora, sem nenhuma preenchida', async () => {
  mostra('A que horas você acordou? Você deitou às 11:45, sábado, 24. Acordei agora');
  assert.equal(valor('escolhe-a-hora'), '');
  await pagina.toca('acordei-nessa-hora');
  mostra('Falta a hora de acordar.');
  await pagina.escreve('escolhe-a-hora', '19:45');
  await pagina.toca('acordei-nessa-hora');
  mostra('Essa hora ainda não chegou.');
  assert.equal(valor('escolhe-a-hora'), '19:45');
});

test('passo 3: "Não lembro" deixa a noite na lista sem total, e completar a hora mostra o total', async () => {
  await pagina.toca('nao-lembro');
  mostra('Últimos 7 dias Hoje Deitou às 11:45 Falta a hora de acordar Ontem 7 h 20');
  await pagina.toca('volta-para-hoje');
  mostra('Sono 0 h');
  await pagina.toca('abre-sono');
  await pagina.toca('corrige-sono', { s: 'aberta' });
  assert.deepEqual([valor('hora-que-deitou'), valor('hora-que-acordou')], ['11:45', '']);
  await pagina.escreve('hora-que-acordou', '18:45');
  assert.equal(resultado(), '7 h de sono Hoje, das 11:45 às 18:45');
  await pagina.toca('anota-sono');
  mostra('Hoje 7 h 11:45 às 18:45 7 h Ontem');
});

test('passo 4: longe da hora de acordar a tela é a do cochilo, com 30 minutos, menos e mais', async () => {
  mostra('Bora um cochilo?', 'Acordar em 30 min Às 20:00 Eu não desperto. Ponha o alarme do celular. Vou dormir');
  naoMostra('Pouquinho');
  await pagina.toca('anda-cochilo', { d: 1 });
  mostra('Acordar em 35 min Às 20:05');
  await pagina.toca('anda-cochilo', { d: -1 });
  await pagina.toca('anda-cochilo', { d: -1 });
  mostra('Acordar em 25 min');
  await pagina.toca('vai-dormir');
  mostra('Acordar às 19:55');
  await pagina.passa(20 * 60e3);
  await pagina.toca('acordei');
  mostra('20 min de sono');
  await pagina.tocaComCalma('como-acordei', { v: 'novo' });
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Sono 7 h 20');
  await pagina.toca('aba', { v: 'cuidados' });
  mostra('Sono Acordar às 18:45');
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('abre-sono');
  mostra('Hoje 7 h 20 19:30 às 19:50 20 min, Novo 11:45 às 18:45 7 h Ontem');
});

test('passo 4: "Já dormi" anota a noite de outro dia, sem hora inventada, e mostra o total antes', async () => {
  await pagina.toca('ja-dormi');
  mostra('Quando você dormiu? Em que dia você acordou? Hoje Ontem Quinta-feira, 22');
  assert.deepEqual([valor('hora-que-deitou'), valor('hora-que-acordou'), /aria-checked="true"/.test(pagina.html)], ['', '', false]);
  await pagina.toca('dia-do-sono', { d: '2026-10-21' });
  await pagina.escreve('hora-que-deitou', '22:30');
  assert.equal(resultado(), '');
  await pagina.escreve('hora-que-acordou', '06:00');
  assert.equal(resultado(), '7 h 30 de sono Das 22:30 (terça-feira, 20) às 6:00 (quarta-feira, 21)');
  await pagina.toca('anota-sono');
  mostra('Quarta-feira, 21 7 h 30 22:30 às 6:00 7 h 30');
});

test('passo 4: a hora que ainda não chegou é explicada, e o que foi preenchido continua lá', async () => {
  await pagina.toca('ja-dormi');
  await pagina.toca('dia-do-sono', { d: '2026-10-24' });
  await pagina.escreve('hora-que-deitou', '20:00');
  await pagina.escreve('hora-que-acordou', '23:00');
  assert.match(resultado(), /ainda não chegou/);
  await pagina.toca('anota-sono');
  mostra('Essa hora ainda não chegou. Confere o dia e a hora?');
  assert.deepEqual([valor('hora-que-deitou'), valor('hora-que-acordou'), /data-d="2026-10-24" role="radio" aria-checked="true"/.test(pagina.html)], ['20:00', '23:00', true]);
  await pagina.toca('fecha-folha');
});

test('passo 4: na lista, uma noite se corrige e outra se apaga com dois toques', async () => {
  await pagina.toca('corrige-sono', { s: 'ontem' });
  mostra('Corrigir o sono Ontem');
  await pagina.escreve('hora-que-acordou', '05:40');
  await pagina.toca('anota-sono');
  mostra('Ontem 6 h 20 23:20 às 5:40');
  await pagina.toca('corrige-sono', { s: 'anteontem' });
  await pagina.toca('apaga-sono');
  mostra('Quinta-feira, 22 7 h 20');
  await pagina.toca('apaga-sono');
  naoMostra('Quinta-feira, 22');
});

test('a mesma noite anotada duas vezes fica duas vezes na lista e conta uma vez no total', async () => {
  await pagina.toca('ja-dormi');
  await pagina.toca('dia-do-sono', { d: '2026-10-23' });
  await pagina.escreve('hora-que-deitou', '23:00');
  await pagina.escreve('hora-que-acordou', '05:00');
  await pagina.toca('anota-sono');
  mostra('Ontem 6 h 40 23:20 às 5:40 6 h 20, Normal 23:00 às 5:00 6 h');
});

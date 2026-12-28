// Os passos 1 a 4 de "Como testar", na demonstração: a Semana, o dia escolhido, o Mês com os filtros e a correção de uma atividade.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { abreAba } from '../../app/casca/navegacao.js';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const tela = () => pagina.camadas.app.innerHTML;
/** As bolinhas de uma linha da semana: # cheia, o apagada e . sem nada. */
const linha = (nome) => {
  const [, dela] = tela().match(new RegExp(`<b>${nome}</b>(.*?)</div>`));
  return [...dela.matchAll(/<i class="([^"]*)"/g)].map(([, classe]) => ({ 'is-cheia': '#', 'is-apagada': 'o' })[classe] ?? '.').join('');
};
const botaoDoMes = (dia) => tela().match(new RegExp(`<button class="dia-do-mes[^"]*"[^>]*data-d="${dia}".*?</button>`))[0];
const partes = (dia) => [...botaoDoMes(dia).matchAll(/class="parte-do-anel assunto--(\w+)( is-cheia)?"/g)].map(([, id, cheia]) => (cheia ? id : '-'));
const kiloDoDia = () => tela().slice(tela().indexOf('class="do-dia"')).match(/class="kilo ((?:kilo--[\w-]+ ?)+)"/)[1];

before(async () => { pagina = await abreApp({ busca: '?demo' }); });
beforeEach(() => abreAba('calendario'));

test('passo 1: a aba abre na semana de hoje, sem dia aberto, com uma linha para cada assunto e uma para o hábito', () => {
  mostra('Sua semana 6 dias de comida. D S T Q Q S S Treino Água Comida Sono Ler 10 páginas Ver o mês inteiro');
  assert.deepEqual([linha('Treino'), linha('Água'), linha('Ler 10 páginas')], ['o#####o', '###o##o', 'o#o#o#o']);
  assert.doesNotMatch(tela(), /class="do-dia"|aria-pressed="true"/);
  assert.match(tela(), /aria-label="domingo, 18 de outubro: Água, Comida e Sono"/);
});

test('passo 1: na semana de recorde o Kilo ergue o troféu e diz "É recorde!", e na vazia não dá bronca', async () => {
  await pagina.toca('muda-semana', { d: -1 });
  mostra('11/10 a 17/10 7 dias de água. É recorde!');
  assert.match(tela(), /kilo--orgulho/);
  for (let i = 0; i < 4; i++) await pagina.toca('muda-semana', { d: -1 });
  mostra('13/09 a 19/09 Essa passou de leve. Tudo bem!');
  naoMostra('Ler 10 páginas');
});

test('passo 2: o dia aparece logo abaixo, com a cara do Kilo e os hábitos feitos, sem botão de mudar os cuidados', async () => {
  await pagina.toca('escolhe-dia', { d: '2026-10-19' });
  mostra('Ler 10 páginas Segunda, 19 Treino: ', 'Água: 8 de 8 copos Comida: 4 de 4 boas Sono: 7 h Café Caprichei Almoço Normal Lanche Caprichei Janta Normal Ler 10 páginas', 'Abrir o treino', 'Outra atividade Ver o mês inteiro');
  assert.equal(kiloDoDia(), 'kilo--exibe');
  for (const toque of ['bebeu', 'tira-copo', 'abre-agua', 'abre-refeicao', 'abre-comida', 'abre-sono', 'corrige-sono', 'marca-habito']) assert.equal(pagina.tem(toque), false, toque);
  await pagina.toca('escolhe-dia', { d: '2026-10-20' });
  mostra('Terça, 20', 'Comida: 2 de 4 boas Sono: 5 h Café Normal Almoço Normal Lanche Besteira Janta Besteira');
  assert.equal(kiloDoDia(), 'kilo--mal kilo--fome-e-sono');
  await pagina.toca('escolhe-dia', { d: '2026-10-21' });
  mostra('Água: 5 de 8 copos');
  assert.equal(kiloDoDia(), 'kilo--mal kilo--com-sede');
});

test('passo 3: o Mês abre com hoje e um anel de quatro partes em cada dia que já chegou', async () => {
  await pagina.toca('escolhe-dia', { d: '2026-10-20' });
  await pagina.toca('abre-mes');
  mostra('Outubro Semana Mês Tudo Treino Água Comida Sono D S T Q Q S S 1 2 3', 'Sábado, 24 Treino: Não anotado Água: 6 de 8 copos Comida: 3 de 4 boas Sono: Não anotado');
  naoMostra('Subiu', 'dias de treino em');
  assert.deepEqual([partes('2026-10-15'), partes('2026-10-20'), partes('2026-10-24'), partes('2026-10-25')], [['treino', 'agua', 'comida', 'sono'], ['treino', 'agua', '-', '-'], ['-', '-', 'comida', '-'], []]);
  assert.match(botaoDoMes('2026-10-24'), /is-hoje".*aria-pressed="true"/);
  assert.match(botaoDoMes('2026-10-15'), /stroke-dasharray="17\.9 85\.8" transform="rotate\(-77 20 20\)"/, 'como no desenho');
});

test('passo 3: cada filtro mostra um assunto só, e o Treino tem as cores, a legenda e a conta do mês', async () => {
  await pagina.toca('abre-mes');
  const cheio = (dia) => botaoDoMes(dia).match(/class="anel-inteiro(?: is-cheia ([\w-]+))?"/)[1] ?? null;
  for (const [filtro, esperado] of [['agua', ['assunto--agua', 'assunto--agua', null]], ['comida', ['assunto--comida', null, 'assunto--comida']], ['sono', ['assunto--sono', null, 'assunto--sono']]]) {
    await pagina.toca('filtra-mes', { v: filtro });
    assert.deepEqual(['2026-10-15', '2026-10-20', '2026-10-21'].map(cheio), esperado, filtro);
  }
  await pagina.toca('filtra-mes', { v: 'treino' });
  mostra('Subiu Igual Dia fraco Outra 18 dias de treino em outubro de 2026.');
  assert.deepEqual([cheio('2026-10-17'), cheio('2026-10-18')], ['cor-free', null]);
  await pagina.toca('muda-mes', { d: -1 });
  mostra('Setembro', 'Subiu Igual', 'Toca num dia pra ver como ele foi.');
  for (let i = 0; i < 9; i++) await pagina.toca('muda-mes', { d: -1 });
  mostra('Dezembro de 2025', 'Nenhum treino anotado em dezembro de 2025.');
});

test('o dia que ainda não chegou não tem anel nem bolinha, e tocar nele diz isso', async () => {
  await pagina.toca('muda-semana', { d: 1 });
  mostra('25/10 a 31/10 Essa semana ainda vai chegar.');
  assert.deepEqual([linha('Água'), linha('Ler 10 páginas')], ['.......', '.......']);
  await pagina.toca('escolhe-dia', { d: '2026-10-28' });
  mostra('Quarta, 28 Esse dia ainda não chegou.');
  assert.equal(pagina.tem('nova-atividade'), false);
  await pagina.toca('abre-mes');
  await pagina.toca('escolhe-dia', { d: '2026-10-28' });
  mostra('Quarta, 28 Esse dia ainda não chegou.');
  assert.doesNotMatch(botaoDoMes('2026-10-28'), /<svg/);
});

test('do mês, Semana volta para a semana do dia escolhido, sem dia aberto', async () => {
  await pagina.toca('abre-mes');
  await pagina.toca('escolhe-dia', { d: '2026-10-07' });
  await pagina.toca('abre-semana');
  mostra('04/10 a 10/10');
  assert.doesNotMatch(tela(), /class="do-dia"/);
  await pagina.toca('abre-mes');
  mostra('Outubro', 'Sábado, 24');
});

test('a bolinha da tela Hoje abre a semana com aquele dia aberto', async () => {
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('calendario', { d: '2026-10-22' });
  mostra('Sua semana', 'Quinta, 22');
});

test('passo 4: corrigir uma atividade de um dia passado aparece no cartão dele', async () => {
  await pagina.toca('abre-mes');
  await pagina.toca('escolhe-dia', { d: '2026-10-17' });
  mostra('Sábado, 17 Treino: Jiu-jitsu', 'Jiu-jitsu 90 min');
  await pagina.toca('corrige-atividade');
  await pagina.toca('tempo-da-atividade', { d: 1 });
  await pagina.toca('anota-atividade');
  mostra('Outubro Semana Mês', 'Sábado, 17 Treino: Jiu-jitsu', 'Jiu-jitsu 95 min');
  await pagina.tocaComCalma('nova-atividade');
  await pagina.toca('escolhe-atividade', { v: 'Corrida' });
  await pagina.tocaComCalma('anota-atividade');
  mostra('Sábado, 17 Treino: Corrida e Jiu-jitsu', 'Corrida 30 min');
});

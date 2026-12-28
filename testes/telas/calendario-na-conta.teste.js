// Os passos 5 e 6 de "Como testar", na conta da pessoa: o que está desligado some e volta, e o Calendário funciona nos quatro temas, sem internet e em duas abas.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { abreAba as abreAbaDoApp } from '../../app/casca/navegacao.js';
import { montaHabito, pausaNoHabito } from '../../app/nucleo/habitos.js';
import { TEMAS } from '../../app/pecas/temas.js';
import { abreAba } from '../apoio/abas.js';
import { exercicio } from '../apoio/caderno.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

/** Sábado, 24 de outubro de 2026. */
const ANA = 'ana@teste.app', HOJE = '2026-10-24', dia = (n) => `2026-10-${n}`, banco = criaBanco();
const refeicoes = (...como) => Object.fromEntries(como.map((um, i) => [['cafe', 'almoco', 'lanche', 'janta'][i], { como: um, prato: [], quando: 1 }]));
const noite = (n, horas) => ({ [`n${n}`]: { deitou: new Date(2026, 9, n, 0).getTime(), acordou: new Date(2026, 9, n, horas).getTime(), meta: 420, quando: 1, como: null, respondeu: 0 } });
const marca = (...ids) => Object.fromEntries(ids.map((id) => [id, { feito: true, quando: 1 }]));
const linha = (n, copos, comida, sono, habitos) => ({ user_id: 'pessoa-1', dia: dia(n), agua: { tablet: copos }, comida, sono, habitos, updated_at: `v-${n}` });
let pagina, outra;

const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const tela = () => pagina.camadas.app.innerHTML;
const linhas = () => [...tela().matchAll(/<div class="linha-da-semana [^"]*"><b>([^<]+)<\/b>(.*?)<\/div>/g)].map(([, nome, dela]) =>
  `${nome} ${[...dela.matchAll(/<i class="([^"]*)"/g)].map(([, classe]) => ({ 'is-cheia': '#', 'is-apagada': 'o' })[classe] ?? '.').join('')}`);
const quantasPartes = () => tela().match(new RegExp(`data-d="${dia(19)}".*?</button>`))[0].match(/class="parte-do-anel/g)?.length ?? 0;
async function liga(...quais) {
  await pagina.toca('aba', { v: 'cuidados' });
  for (const qual of quais) await pagina.toca(`liga-${qual}`);
  await pagina.toca('aba', { v: 'calendario' });
}

before(async () => {
  banco.criaConta(ANA, 'segredo');
  const criado = new Date(2026, 9, 1, 10).getTime(), ler = montaHabito({ nome: 'Ler', cara: 'ler', dias: [1, 3] }, criado);
  const parado = pausaNoHabito(montaHabito({ nome: 'Correr <cedo>', cara: 'corpo', dias: [1, 2, 3, 4, 5] }, criado), true, new Date(2026, 9, 14, 10).getTime());
  banco.perfis[0].settings = { seeded: true, segueDieta: { valor: false, quando: 1 }, habitos: { ler, parado } };
  banco.tabelas.workouts.push({ tenant_id: 'caderno-1', id: 'peito', name: 'Peito', position: 0, example: false });
  const { id, name, tech, blocks, reps, rest, goal } = exercicio();
  banco.tabelas.exercises.push({ tenant_id: 'caderno-1', id, workout_id: 'peito', name, tech, blocks, reps, rest, goal, position: 0 });
  banco.tabelas.cuidados.push(
    linha(12, 8, refeicoes('normal', 'normal', 'normal'), noite(12, 7), marca('ler', 'parado')), linha(19, 8, refeicoes('normal', 'normal', 'normal', 'nada'), noite(19, 5), marca('ler')),
    linha(20, 9, refeicoes('besteira', 'normal', 'nada'), null, marca('ler')), linha(22, 3, null, noite(22, 8), null),
  );
  banco.semInternet = true;
  banco.antesDe = ({ tabela }) => { banco.semInternet = tabela === 'cuidados'; };
  pagina = await abreApp({ supabase: criaSupabaseFalso(banco), agora: new Date(2026, 9, 24, 10).getTime() });
  banco.semInternet = false;
  await pagina.escreve('email', ANA);
  await pagina.escreve('senha', 'segredo');
  await pagina.envia('entrar');
  await pagina.passa(1);
});
beforeEach(() => abreAbaDoApp('calendario'));

test('num aparelho novo, o Calendário diz que os dias antigos ainda vêm, e eles aparecem sozinhos quando chegam', async () => {
  mostra('Os dias antigos ainda estão vindo da sua conta.');
  assert.deepEqual(linhas().slice(0, 2), ['Treino ooooooo', 'Água ooooooo']);
  banco.antesDe = () => {};
  banco.semInternet = false;
  pagina.avisa('online');
  await pagina.passa(1);
  naoMostra('Os dias antigos');
  mostra('2 dias de água. É recorde!');
  assert.deepEqual(linhas(), ['Treino ooooooo', 'Água o##oooo', 'Comida o#ooooo', 'Sono oooo#oo', 'Ler .##o...']);
});

test('o hábito pausado aparece só nas semanas em que valia, com o nome como a pessoa escreveu', async () => {
  await pagina.toca('muda-semana', { d: -1 });
  assert.deepEqual(linhas().slice(-2), ['Ler .#.o...', 'Correr &lt;cedo&gt; .#o....']);
  await pagina.toca('escolhe-dia', { d: dia(12) });
  mostra('Segunda, 12', 'Janta Não anotado Ler Correr <cedo>');
});

test('num dia passado sem quase nada anotado, só pesa o que ficou abaixo', async () => {
  await pagina.toca('escolhe-dia', { d: dia(22) });
  mostra('Quinta, 22 Treino: Não anotado Água: 3 de 8 copos Comida: Não anotado Sono: 8 h');
  assert.match(tela(), /class="do-dia"[\s\S]*kilo--com-sede/);
  await pagina.toca('escolhe-dia', { d: dia(18) });
  mostra('Domingo, 18 Treino: Não anotado Água: Não anotado Comida: Não anotado Sono: Não anotado');
  assert.match(tela(), /class="do-dia"[\s\S]*kilo--acena/);
});

test('passo 5: a comida desligada some da semana, dos filtros, do anel e do dia. Ligada de novo, tudo volta', async () => {
  const antes = linhas();
  await liga('comida');
  assert.deepEqual(linhas(), antes.filter((uma) => !uma.startsWith('Comida')));
  await pagina.toca('escolhe-dia', { d: dia(20) });
  naoMostra('Comida', 'Besteira');
  assert.match(tela(), /class="do-dia"[\s\S]*kilo--exibe/, 'a cara ignora a comida');
  await pagina.toca('abre-mes');
  assert.deepEqual([quantasPartes(), pagina.tem('filtra-mes', { v: 'comida' }), pagina.tem('filtra-mes', { v: 'agua' })], [3, false, true]);
  await liga('comida');
  assert.deepEqual(linhas(), antes);
  await pagina.toca('abre-mes');
  assert.deepEqual([quantasPartes(), pagina.tem('filtra-mes', { v: 'comida' })], [4, true]);
});

test('só com o Treino, os filtros somem e o mês mostra as cores. Com os Hábitos desligados, as linhas deles também', async () => {
  await liga('agua', 'comida', 'sono', 'habitos');
  assert.deepEqual(linhas(), ['Treino ooooooo']);
  await pagina.toca('abre-mes');
  mostra('Subiu Igual Dia fraco Outra Nenhum treino anotado em outubro de 2026.');
  assert.deepEqual([pagina.tem('filtra-mes'), quantasPartes()], [false, 0]);
  await liga('agua', 'comida', 'sono', 'habitos');
  assert.equal(linhas().length, 5);
});

test('passo 6: nos quatro temas, a semana e o mês continuam lá', async () => {
  for (const [tema] of TEMAS) {
    await pagina.toca('aba', { v: 'cuidados' });
    await pagina.toca('abre-temas');
    await pagina.toca('prova-tema', { v: tema });
    await pagina.toca('usa-tema');
    await pagina.toca('aba', { v: 'calendario' });
    assert.deepEqual([document.documentElement.dataset.theme, linhas().length], [tema, 5]);
    await pagina.toca('abre-mes');
    assert.equal(quantasPartes(), 4, tema);
  }
});

test('passo 6: sem internet, o que outra aba anota aparece na hora, também o hábito apagado', async () => {
  outra = await abreAba({ id: 'pessoa-1', email: ANA });
  banco.semInternet = true;
  const avisa = async () => {
    pagina.avisa('storage', { key: 'bloquinho' });
    await pagina.passa(5);
  };
  outra.bebeCopos(HOJE, 8);
  await avisa();
  mostra('3 dias de água. É recorde!');
  assert.equal(linhas()[1], 'Água o##ooo#');
  outra.volta();
  outra.apagaHabito('ler');
  await avisa();
  assert.equal(linhas().length, 4);
  await pagina.toca('muda-semana', { d: -1 });
  assert.deepEqual(linhas().slice(3), ['Sono o#ooooo', 'Correr &lt;cedo&gt; .#o....'], 'some também das semanas passadas');
  outra.fecha();
});

test('com o Calendário aberto, a cara de hoje acompanha a hora', async () => {
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('escolhe-dia', { d: HOJE });
  assert.doesNotMatch(tela(), /kilo--com-fome/);
  outra.anotaRefeicao(HOJE, 'cafe', { como: 'normal', prato: [] });
  await pagina.passa(6 * 3600e3);
  assert.match(tela(), /class="do-dia"[\s\S]*kilo--com-fome/, 'passou a hora do almoço');
});

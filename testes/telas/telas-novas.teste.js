// Os passos 1 a 5 de "Como testar" na demonstração: as telas da lista com o visual novo, corrigir uma atividade, o histórico e a edição.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const guardado = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo'));
const casca = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

/** Só peças do Kilo: a tela ou a folha dele, e nada da caderneta. */
function confereVisual(nome, pose) {
  assert.match(pagina.html, /class="(?:tela|folha)\b/, nome);
  if (pose) assert.ok(pagina.html.includes(`kilo--${pose}`), `${nome}: falta o Kilo ${pose}`);
  assert.doesNotMatch(pagina.html, /class="(?:[^"]* )?(?:btn|card|link|t-title|t-section|field|bsheet|stepper|tp|tag|delta|folio)[" ]/, nome);
}

before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });

test('1: as telas da lista têm o visual novo', async () => {
  await pagina.toca('abre-tecnicas');
  confereVisual('Técnicas', 'aponta');
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('aba', { v: 'calendario' });
  confereVisual('Calendário', 'joia');
  await pagina.toca('escolhe-dia', { d: '2026-10-24' });
  await pagina.toca('nova-atividade');
  confereVisual('Outra atividade', 'trota');
  mostra('Voltar O que você fez? Correr Pedalar Nadar Jiu-jitsu Futebol Corda Alongar Dançar Ler Fiz outra coisa Criar um hábito');
  await pagina.toca('escolhe-atividade', { v: 'Jiu-jitsu' });
  confereVisual('Jiu-jitsu', 'ginga');
  await pagina.tocaComCalma('fecha-folha');
  await pagina.toca('sai-das-atividades');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  confereVisual('Conta', 'cabeca');
  await pagina.toca('abre-instalar');
  confereVisual('Pôr na tela do celular', 'acena');
  await pagina.toca('fecha-instalar');
  await pagina.toca('aba', { v: 'cuidados' });
  assert.doesNotMatch(casca, /spine|stack|Barlow|Nanum|data-kilo/);
});

test('2: o dia tem a cor do treino, e corrigir troca a anotação no mesmo dia', async () => {
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('abre-mes');
  await pagina.toca('filtra-mes', { v: 'treino' });
  mostra('Subiu Igual Dia fraco Outra');
  assert.match(pagina.html, /data-d="2026-10-17"[^>]*><svg[^>]*><circle class="anel-inteiro is-cheia cor-free"/);
  assert.match(pagina.html, /<circle class="anel-inteiro is-cheia cor-down"/);
  await pagina.toca('escolhe-dia', { d: '2026-10-17' });
  const antes = guardado().sessions.find(({ kind, startedAt }) => kind === 'free' && new Date(startedAt).getDate() === 17);
  await pagina.toca('corrige-atividade', { s: antes.id });
  mostra('Jiu-jitsu Sábado, 17', '90 min', `Rolas ${antes.details.rolas}`, 'Salvar Trocar a atividade');
  assert.equal([...pagina.html.matchAll(/aria-pressed="true">([^<]+)</g)].filter(([, nome]) => antes.details.golpes.includes(nome)).length, antes.details.golpes.length, 'os golpes já marcados');
  await pagina.toca('tempo-da-atividade', { d: 1 });
  await pagina.toca('rolas', { d: 1 });
  await pagina.toca('todos-os-golpes');
  await pagina.toca('golpe', { v: 'Omoplata' });
  await pagina.escreve('outros-golpes', 'berimbolo');
  await pagina.escreve('nota-da-atividade', 'soltar o quadril');
  await pagina.toca('anota-atividade');
  assert.equal(pagina.aviso, 'Atividade corrigida.');
  mostra('95 min', `${antes.details.rolas + 1} rolas. Encaixei`, 'omoplata e berimbolo.', 'O que aprendi: soltar o quadril');
  const depois = guardado().sessions.filter(({ kind, startedAt }) => kind === 'free' && new Date(startedAt).getDate() === 17);
  assert.deepEqual(depois.map(({ id, startedAt, minutes }) => [id, startedAt, minutes]), [[antes.id, antes.startedAt, 95]]);
});

test('2: a correção pode trocar a atividade, e sair sem salvar não muda nada', async () => {
  const antes = JSON.stringify(guardado().sessions);
  await pagina.tocaComCalma('corrige-atividade');
  await pagina.toca('troca-de-atividade');
  mostra('Voltar Sábado, 17 O que você fez? Correr');
  assert.equal(pagina.tem('cria-um-habito'), false, 'aqui só se troca a atividade');
  await pagina.toca('escolhe-atividade', { v: 'Natação' });
  mostra('Voltar Sábado, 17 Natação Tempo 95 min');
  await pagina.tocaComCalma('sai-da-atividade');
  await pagina.toca('sai-das-atividades');
  mostra('Sábado, 17 Treino: Jiu-jitsu', 'Jiu-jitsu 95 min');
  assert.equal(JSON.stringify(guardado().sessions), antes);
  await pagina.toca('corrige-atividade');
  await pagina.toca('troca-de-atividade');
  await pagina.toca('fiz-outra-coisa');
  await pagina.escreve('nome-da-atividade', '  ');
  await pagina.toca('escolhe-a-escrita');
  assert.equal(pagina.aviso, 'Escreve o que você fez.');
  await pagina.escreve('nome-da-atividade', 'Natação');
  await pagina.toca('escolhe-a-escrita');
  await pagina.tocaComCalma('anota-atividade');
  mostra('Natação 95 min soltar o quadril Corrigir Apagar');
});

test('2: com mais de uma coisa no dia aparece o pontinho, e apagar pede um segundo toque', async () => {
  await pagina.tocaComCalma('nova-atividade');
  await pagina.toca('fiz-outra-coisa');
  await pagina.toca('escolhe-atividade', { v: 'Yoga' });
  await pagina.tocaComCalma('anota-atividade');
  assert.match(pagina.html, /class="dia-do-mes tem-mais" data-a="escolhe-dia" data-d="2026-10-17"/);
  mostra('Yoga 30 min Corrigir Apagar Natação 95 min');
  const quantas = guardado().sessions.length;
  await pagina.tocaComCalma('apaga-atividade');
  assert.equal(guardado().sessions.length, quantas);
  await pagina.toca('apaga-atividade', {}, 0);
  assert.equal(guardado().sessions.length, quantas - 1);
  assert.doesNotMatch(pagina.texto, /Yoga/);
});

test('3: o gráfico tem o peso mais alto de cada treino, a legenda e o último ponto maior', async () => {
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('abre-treino', { w: 'wC' });
  await pagina.toca('historico', {}, 0);
  confereVisual('Histórico', 'joia');
  const pesos = guardado().logs.filter(({ name }) => name === 'Agachamento livre').map(({ load }) => load);
  const noGrafico = [...pagina.html.matchAll(/<text x="\d+" y="\d+" font-size="\d+">([^<]+)<\/text>/g)].map(([, n]) => +n.replace(',', '.'));
  assert.deepEqual(noGrafico, pesos.slice(-10));
  mostra('O peso mais alto de cada treino, em kg', 'Sobe na próxima Repete o peso Baixa', `Subiu ${pesos.at(-1) - pesos[0]} kg em menos de um mês!`.replace('.', ','));
  assert.deepEqual([...pagina.html.matchAll(/<circle cx="\d+" cy="\d+" r="(9|13)"/g)].map(([, raio]) => raio), [...pesos.slice(1).map(() => '9'), '13']);
});

test('3: no cardio são os minutos, com a legenda da meta', async () => {
  await pagina.toca('abre-treino');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-treino', { w: 'wA' });
  await pagina.toca('historico', {}, -1);
  mostra('Esteira Os minutos de cada treino', 'Meta batida Meta não batida');
  assert.doesNotMatch(pagina.texto, /Subiu \d/);
});

test('4: três treinos na lista, Ver todos mostra o resto, e apagar pede um segundo toque', async () => {
  const linhas = () => [...pagina.html.matchAll(/data-a="abre-registro"/g)].length, esteiras = () => guardado().logs.filter(({ name }) => name === 'Esteira').length;
  const total = esteiras();
  assert.ok(total > 3);
  assert.equal(linhas(), 3);
  await pagina.toca('ver-todos');
  assert.equal(linhas(), total);
  assert.equal(pagina.tem('ver-todos'), false);
  await pagina.toca('abre-registro', {}, 0);
  confereVisual('Detalhes', 'aponta');
  mostra('Apagar Fechar');
  await pagina.toca('apaga-registro');
  assert.equal(esteiras(), total);
  await pagina.passa(4000);
  await pagina.toca('apaga-registro');
  assert.equal(esteiras(), total, 'passado o tempo, pergunta de novo');
  await pagina.toca('apaga-registro');
  assert.equal(esteiras(), total - 1);
  assert.equal(linhas(), total - 1);
  assert.doesNotMatch(pagina.html, /class="folha"/);
});

test('5: um exercício aberto por vez, com setas e botões de menos e mais', async () => {
  await pagina.toca('abre-treino');
  await pagina.toca('edita-treino');
  confereVisual('Editar');
  const [supino, crucifixo] = guardado().workouts[0].exercises, treino = () => guardado().workouts[0].exercises;
  const aberto = () => [...pagina.html.matchAll(/data-in="nome-do-exercicio" data-e="(\w+)"/g)].map(([, id]) => id);
  assert.deepEqual(aberto(), [supino.id]);
  await pagina.toca('move-exercicio', { e: supino.id, d: 1 });
  assert.deepEqual(treino().slice(0, 2).map(({ id }) => id), [crucifixo.id, supino.id]);
  assert.deepEqual(aberto(), [supino.id], 'descer o primeiro logo ao entrar não fecha');
  await pagina.toca('edicao-pronta');
  await pagina.toca('edita-treino');
  assert.deepEqual(aberto(), [crucifixo.id], 'ao entrar de novo, abre o que ficou em primeiro');
  await pagina.toca('move-exercicio', { e: supino.id, d: -1 });
  assert.deepEqual(treino().slice(0, 2).map(({ id }) => id), [supino.id, crucifixo.id]);
  assert.deepEqual(aberto(), [crucifixo.id], 'subir um fechado não abre nem fecha nada');
  await pagina.toca('abre-exercicio', { e: supino.id });
  await pagina.toca('abre-exercicio', { e: crucifixo.id });
  assert.deepEqual(aberto(), [crucifixo.id], 'abrir um fecha o outro');
  await pagina.toca('move-exercicio', { e: crucifixo.id, d: -1 });
  assert.deepEqual(treino().slice(0, 2).map(({ id }) => id), [crucifixo.id, supino.id]);
  assert.equal(pagina.tem('move-exercicio', { e: crucifixo.id, d: -1 }), false, 'o primeiro não sobe mais');
  await pagina.toca('move-exercicio', { e: crucifixo.id, d: 1 });
  assert.deepEqual(treino().slice(0, 2).map(({ id }) => id), [supino.id, crucifixo.id]);
  assert.deepEqual(aberto(), [crucifixo.id], 'mudar de lugar não fecha');
  await pagina.toca('anda-numero', { k: 'blocks', d: 1 });
  await pagina.toca('anda-numero', { k: 'reps', d: -1 });
  await pagina.toca('anda-numero', { k: 'rest', d: 1 });
  const { blocks, reps, rest } = treino()[1];
  assert.deepEqual([blocks, reps, rest], [7, 3, 15]);
  await pagina.escreve('numero-do-exercicio', '12', 2);
  assert.equal(treino()[1].rest, 12, 'tocar no número deixa escrever');
});

test('5: apagar o exercício pergunta de novo se a pessoa mexeu em outra coisa', async () => {
  const quantos = () => guardado().workouts[0].exercises.length, antes = quantos();
  await pagina.toca('apaga-exercicio');
  await pagina.toca('anda-numero', { k: 'blocks', d: -1 });
  await pagina.toca('apaga-exercicio');
  assert.equal(quantos(), antes);
  await pagina.toca('apaga-exercicio');
  assert.equal(quantos(), antes - 1);
  assert.match(pagina.html, /data-in="nome-do-exercicio"[^>]*value="Supino inclinado com halteres"/, 'abre o primeiro');
});

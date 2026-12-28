// O passo 1 de "Como testar", na demonstração: anotar, corrigir e apagar o que se fez fora do treino, pela tela "Mais".
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const avulsas = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo')).sessions.filter(({ kind }) => kind === 'free');
const distancia = () => pagina.acha('distancia')?.atributos.value;
const marcados = () => pagina.acha('app').elementos.filter(({ atributos }) => atributos['data-a'] === 'esforco' && atributos['aria-pressed'] === 'true').map(({ dataset }) => dataset.v);
const escolhe = async (nome) => {
  await pagina.tocaComCalma('nova-atividade');
  await pagina.toca('escolhe-atividade', { v: nome });
  await pagina.passa(500);
};
let antigas;

before(async () => {
  pagina = await abreApp({ busca: '?demo=novo' });
  antigas = JSON.stringify(avulsas());
});

test('"Mais" mostra as nove atividades e "Fiz outra coisa", e "Hoje" volta', async () => {
  await pagina.toca('nova-atividade');
  mostra('Hoje O que você fez? Correr Pedalar Nadar Jiu-jitsu Futebol Corda Alongar Dançar Ler Fiz outra coisa Criar um hábito Meus hábitos');
  await pagina.toca('sai-das-atividades');
  mostra('Mais Fiz algo');
});

test('a corrida começa com 30 minutos, sem distância e sem esforço, e guarda 5,2 km', async () => {
  await escolhe('Corrida');
  mostra('Voltar Hoje Corrida Tempo 30 min Distância km Como foi? Leve Médio Puxado Anotar');
  assert.deepEqual([distancia(), marcados()], ['', []]);
  await pagina.toca('tempo-da-atividade', { d: 1 });
  await pagina.toca('anda-distancia', { d: 1 });
  assert.equal(distancia(), '0,5');
  await pagina.escreve('distancia-da-atividade', '5,2');
  await pagina.toca('esforco', { v: 'medio' });
  assert.deepEqual([distancia(), marcados()], ['5,2', ['medio']]);
  await pagina.escreve('nota-da-atividade', 'na praia <b>cedo</b>');
  await pagina.toca('anota-atividade');
  assert.equal(pagina.aviso, 'Anotado no calendário.');
  mostra('Mais Fiz algo');
  assert.deepEqual(avulsas().at(-1).details, { metros: 5200, esforco: 'medio' });
  await pagina.tocaComCalma('aba', { v: 'calendario' });
  await pagina.toca('escolhe-dia', { d: '2026-10-24' });
  mostra('Corrida 35 min 5,2 km, esforço médio na praia <b>cedo</b> Corrigir Apagar');
  assert.doesNotMatch(pagina.html, /<b>cedo/);
});

test('corrigir abre a corrida preenchida, muda e volta para o calendário', async () => {
  const { id, startedAt } = avulsas().at(-1);
  await pagina.toca('corrige-atividade', { s: id });
  mostra('Voltar Hoje Corrida Tempo 35 min', 'Trocar a atividade Salvar');
  assert.deepEqual([distancia(), marcados()], ['5,2', ['medio']]);
  await pagina.toca('anda-distancia', { d: -1 });
  await pagina.toca('esforco', { v: 'medio' });
  assert.deepEqual([distancia(), marcados()], ['4,7', []], 'tocar no marcado desmarca');
  await pagina.toca('esforco', { v: 'puxado' });
  await pagina.toca('anota-atividade');
  assert.equal(pagina.aviso, 'Atividade corrigida.');
  mostra('Corrida 35 min 4,7 km, esforço puxado');
  assert.deepEqual([avulsas().at(-1).id, avulsas().at(-1).startedAt], [id, startedAt]);
});

test('apagar pergunta antes, a corrida some, e as antigas continuam iguais', async () => {
  const { id } = avulsas().at(-1);
  await pagina.tocaComCalma('apaga-atividade', { s: id });
  mostra('4,7 km');
  await pagina.toca('apaga-atividade', { s: id });
  assert.equal(pagina.aviso, 'Atividade apagada.');
  naoMostra('4,7 km');
  assert.equal(JSON.stringify(avulsas()), antigas);
});

test('a natação é em metros, de 50 em 50', async () => {
  await escolhe('Natação');
  await pagina.toca('anda-distancia', { d: 1 });
  assert.equal(distancia(), '50');
  await pagina.escreve('distancia-da-atividade', '1.500');
  await pagina.toca('anota-atividade');
  mostra('Natação 30 min 1.500 m');
});

test('cada atividade pede só o que faz sentido, e a nota existe em todas', async () => {
  const pede = {};
  for (const nome of ['Bike', 'Futebol', 'Corda', 'Alongamento', 'Dança', 'Leitura']) {
    await escolhe(nome);
    pede[nome] = ['anda-distancia', 'esforco'].map((acao) => pagina.tem(acao));
    assert.ok(pagina.acha('fNote'), nome);
    await pagina.toca('sai-da-atividade');
    await pagina.toca('sai-das-atividades');
  }
  assert.deepEqual(pede, { Bike: [true, true], Futebol: [false, true], Corda: [false, true], Alongamento: [false, true], Dança: [false, true], Leitura: [false, false] });
});

test('o jiu-jitsu continua com a ficha dele, começa com 90 minutos e fecha para o "Mais"', async () => {
  await escolhe('Jiu-jitsu');
  mostra('Jiu-jitsu Hoje De kimono Sem kimono Tempo 90 min Rolas 0');
  assert.deepEqual([pagina.tem('esforco'), pagina.tem('anda-distancia')], [false, false]);
  await pagina.toca('fecha-folha');
  mostra('O que você fez? Correr');
  await pagina.toca('escolhe-atividade', { v: 'Jiu-jitsu' });
  await pagina.tocaComCalma('troca-de-atividade');
  mostra('O que você fez? Correr');
  await pagina.toca('escolhe-atividade', { v: 'Futebol' });
  mostra('Futebol Tempo 30 min');
  await pagina.tocaComCalma('sai-da-atividade');
  await pagina.toca('sai-das-atividades');
});

test('em "Fiz outra coisa" a pessoa escreve o nome ou toca em Caminhada ou Yoga', async () => {
  await pagina.toca('nova-atividade');
  await pagina.toca('fiz-outra-coisa');
  mostra('O que você fez? Caminhada Yoga Continuar');
  await pagina.toca('escolhe-a-escrita');
  assert.equal(pagina.aviso, 'Escreve o que você fez.');
  await pagina.toca('escolhe-atividade', { v: 'Caminhada' });
  assert.deepEqual([pagina.tem('anda-distancia'), pagina.tem('esforco')], [true, true]);
  await pagina.tocaComCalma('sai-da-atividade');
  await pagina.toca('escolhe-atividade', { v: 'Yoga' });
  assert.deepEqual([pagina.tem('anda-distancia'), pagina.tem('esforco')], [false, true]);
  await pagina.tocaComCalma('sai-da-atividade');
  await pagina.escreve('nome-da-atividade', 'Vôlei <na praia>');
  await pagina.toca('escolhe-a-escrita');
  mostra('Vôlei <na praia> Tempo 30 min Como foi?');
  assert.equal(pagina.tem('anda-distancia'), false);
  await pagina.tocaComCalma('esforco', { v: 'leve' });
  await pagina.toca('anota-atividade');
  mostra('Vôlei <na praia> 30 min Esforço leve');
  assert.doesNotMatch(pagina.html, /<na praia/);
  await pagina.tocaComCalma('nova-atividade');
  await pagina.toca('fiz-outra-coisa');
  await pagina.escreve('nome-da-atividade', 'treino de BJJ');
  await pagina.toca('escolhe-a-escrita');
  mostra('treino de BJJ Hoje De kimono');
  await pagina.tocaComCalma('fecha-folha');
  await pagina.toca('volta-para-as-atividades');
  mostra('Correr Pedalar');
  await pagina.toca('sai-das-atividades');
});

test('no calendário, "Outra atividade" anota no dia escolhido', async () => {
  await pagina.toca('muda-semana', { d: -1 });
  await pagina.toca('escolhe-dia', { d: '2026-10-11' });
  await pagina.toca('nova-atividade');
  mostra('Voltar Domingo, 11 O que você fez?');
  await pagina.toca('escolhe-atividade', { v: 'Leitura' });
  mostra('Voltar Domingo, 11 Leitura Tempo 30 min Anotar');
  await pagina.tocaComCalma('anota-atividade');
  mostra('Domingo, 11 Treino: Leitura', 'Leitura 30 min');
  assert.equal(new Date(avulsas().at(-1).startedAt).getDate(), 11);
});

test('a atividade de quem estava anotando à meia-noite fica no dia em que começou', async () => {
  await pagina.tocaComCalma('aba', { v: 'hoje' });
  await escolhe('Corda');
  await pagina.passa(5 * 3600e3);
  await pagina.toca('tempo-da-atividade', { d: 1 });
  mostra('Sábado, 24 Corda Tempo 35 min');
  await pagina.toca('anota-atividade');
  assert.equal(new Date(avulsas().at(-1).startedAt).getDate(), 24);
});

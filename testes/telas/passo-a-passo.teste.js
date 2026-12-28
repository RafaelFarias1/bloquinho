// Os passos 1, 2 e 3 de "Como testar": um treino que melhora, um mais fraco e o exercício deixado no meio.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

const MINUTO = 60e3;
let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);
const caderno = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo'));

/** Faz as séries que faltam, sem pular o descanso. */
async function fazTudo(descanso) {
  while (pagina.tem('terminou')) {
    await pagina.tocaComCalma('terminou');
    if (pagina.tem('ja-vou')) await pagina.passa(descanso);
  }
}

/** O botão da Lista, para ler o que ele passa a dizer. */
function botaoDaLista() {
  const botao = { textContent: '', dataset: {}, classList: { add() {} }, getAttribute: () => 'sai-da-serie' };
  return Object.assign(botao, { closest: () => botao });
}

before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });

test('passo 1: Bora! abre direto a série do treino em destaque', async () => {
  await pagina.toca('comeca-treino');
  mostra('1 de 5', 'Supino inclinado com halteres 29 kg', 'Série 1 de 3', 'Terminei!');
  await fazTudo(90e3);
  mostra('Fechou todas! Vai subir.');
});

test('passo 1: anotou, abre sozinho o próximo, também numa técnica com blocos', async () => {
  await pagina.tocaComCalma('anota-exercicio');
  mostra('2 de 5', 'Crucifixo na máquina', 'Bloco 1 de 6');
  await fazTudo(10e3);
  mostra('Quantas reps saíram no último bloco? 4');
  for (let i = 0; i < 5; i++) await pagina.toca('muda-rep', { d: 1, i: 5 });
  mostra('Fechou tudo! Vai subir mais.', 'Quantas reps saíram no último bloco? 9');
  await pagina.tocaComCalma('anota-exercicio');
});

test('passo 1: quem escolhe outro exercício na lista volta ao pulado no fim', async () => {
  mostra('3 de 5', 'Desenvolvimento com halteres');
  await pagina.tocaComCalma('sai-da-serie');
  mostra('Treino A. 2 de 5 feitos.', 'Encerrar o treino por aqui', 'Continuar');
  await pagina.toca('faz-exercicio', { e: 'e4' });
  mostra('4 de 5', 'Elevação lateral', 'máx reps');
  await fazTudo(15e3);
  mostra('Quantas reps saíram no último bloco?');
  await pagina.tocaComCalma('anota-exercicio');
});

test('passo 1: o cardio passa pelo preparo, conta o tempo e deixa corrigir', async () => {
  mostra('5 de 5', 'Esteira', 'Hoje: mantém a meta', 'Começar', 'Só anotar');
  await pagina.tocaComCalma('comeca-serie');
  mostra('A meta é 20 min.');
  const lista = botaoDaLista();
  pagina.avisa('click', { target: lista });
  assert.equal(lista.textContent, 'Sair sem anotar?', 'com o relógio andando também avisa');
  await pagina.passa(32 * MINUTO);
  mostra('Meta batida!');
  await pagina.toca('terminou-tempo');
  mostra('Quantos minutos? 32');
  await pagina.toca('muda-minuto', { d: 1 });
  await pagina.escreve('distancia', '4,2');
  mostra('Quantos minutos? 33', 'Anotar e ir pro próximo');
  await pagina.tocaComCalma('anota-exercicio');
  assert.deepEqual([caderno().logs.at(-1).total, caderno().logs.at(-1).km], [33, 4.2]);
  mostra('3 de 5', 'Desenvolvimento com halteres');
});

test('passo 1: depois do último, a festa do fim do treino', async () => {
  await fazTudo(90e3);
  mostra('Anotar e ver o resultado');
  await pagina.tocaComCalma('anota-exercicio');
  mostra('Você ficou mais forte!', 'Na próxima, põe mais Supino inclinado com halteres 29');
  assert.match(pagina.texto, /\+\d+(,\d)?% Você ficou/);
  assert.match(pagina.html, /class="confete"/);
  assert.equal(pagina.tem('abre-motivo'), false);
  await pagina.tocaComCalma('fecha-resultado');
  mostra('Feito! Agora descansa.', 'O próximo é Costas');
});

test('passo 2: Falhei antes numa série normal pergunta as reps, descansa e segue', async () => {
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('comeca-treino');
  await pagina.toca('falhei');
  await pagina.toca('falhei-com', { v: 4 });
  mostra('1:30 Quantas reps saíram? 4 Depois: série 2', 'Já vou');
  await pagina.passa(90e3);
  mostra('Série 2 de 3');
  await pagina.toca('falhei');
  await pagina.toca('fecha-pergunta');
  mostra('Série 2 de 3');
  await pagina.tocaComCalma('terminou');
  await pagina.toca('muda-rep', { d: -1 });
  await pagina.tocaComCalma('ja-vou');
  await pagina.toca('falhei');
  await pagina.toca('falhei-com', { v: 5 });
  mostra('Pesou hoje. Acontece!', 'Suas reps de hoje 4 9 5');
});

test('passo 2: tocar numa série corrige as reps e a carga, e só a última se apaga', async () => {
  await pagina.toca('corrige-serie', { i: 0 });
  mostra('Série 1 4');
  naoMostra('Apagar');
  await pagina.toca('muda-carga', { d: '1' });
  await pagina.toca('fecha-pergunta');
  await pagina.toca('corrige-serie', { i: 2 });
  await pagina.toca('tira-bloco');
  mostra('Suas reps de hoje 4 70,5 kg 9 69,5 kg', 'Faltou marcar uma série');
  await pagina.toca('poe-bloco');
  await pagina.tocaComCalma('anota-exercicio');
  const { reps, loads } = caderno().logs.at(-1);
  assert.deepEqual({ reps, loads }, { reps: [4, 9, 10], loads: [70.5, 69.5, 69.5] });
});

test('passo 3: sair pela Lista no meio avisa, e sem confirmar o exercício continua', async () => {
  mostra('Remada curvada', 'Bloco 1 de 5');
  await pagina.tocaComCalma('terminou');
  await pagina.passa(20e3);
  const antes = caderno().logs.length, lista = botaoDaLista();
  pagina.avisa('click', { target: lista });
  assert.equal(lista.textContent, 'Sair sem anotar?');
  mostra('Bloco 2 de 5');
  await pagina.passa(4000);
  mostra('Lista 2 de 4 Mais', 'Bloco 2 de 5');
  assert.equal(caderno().logs.length, antes);
});

test('passo 3: Só anotar deixa a série feita como está e preenche as que faltam', async () => {
  await pagina.toca('so-anotar');
  mostra('Suas reps de hoje 3 3 3 3 3');
  await pagina.tocaComCalma('anota-exercicio');
  mostra('Remada baixa 64,5 kg');
  await pagina.tocaComCalma('falhei');
  await pagina.toca('falhei-com', { v: 7 });
  await pagina.toca('abre-carga');
  await pagina.escreve('carga', '60');
  await pagina.toca('fecha-pergunta');
  await pagina.tocaComCalma('ja-vou');
  await pagina.toca('so-anotar');
  mostra('Suas reps de hoje 7 64,5 kg 12 60 kg 12 60 kg');
});

test('descartar fica no Mais e pede um segundo toque', async () => {
  const antes = caderno().logs.length;
  await pagina.toca('abre-mais');
  await pagina.toca('descarta');
  mostra('Suas reps de hoje');
  await pagina.toca('descarta');
  mostra('Treino B. 2 de 4 feitos.');
  assert.equal(caderno().logs.length, antes);
});

test('no Mais dá para desfazer a série e encerrar o exercício', async () => {
  await pagina.toca('comeca-treino');
  await pagina.toca('abre-mais');
  naoMostra('Encerrar aqui');
  mostra('Ligar som e voz', 'Séries normais 3 séries de 8 a 12 reps');
  await pagina.toca('fecha-pergunta');
  await pagina.tocaComCalma('terminou');
  await pagina.toca('abre-mais');
  await pagina.toca('desfaz');
  mostra('Série 1 de 3');
  await pagina.tocaComCalma('terminou');
  await pagina.toca('abre-mais');
  await pagina.toca('encerra-serie');
  mostra('Suas reps de hoje 12 Errei alguma?');
  await pagina.tocaComCalma('anota-exercicio');
});

test('encerrar pela metade pede dois toques e mostra quantos exercícios foram feitos', async () => {
  await pagina.tocaComCalma('sai-da-serie');
  await pagina.toca('encerra-treino');
  mostra('3 de 4 feitos.');
  await pagina.toca('encerra-treino');
  mostra('Tem dia que é assim. Você veio, e isso conta. 3 de 4 exercícios feitos', 'Contar o que rolou');
  await pagina.toca('fecha-resultado');
  mostra('Costas 3 de 4 Ver o resultado', 'O próximo é Pernas');
});

test('o Kilo dorme até a meia-noite, e no dia seguinte volta a tela Hoje', async () => {
  await pagina.passa(12 * 60 * MINUTO);
  pagina.avisa('visibilitychange');
  mostra('Primeiro copo', 'O treino de hoje é Pernas');
});

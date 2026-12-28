// Os passos 2, 3, 4 e 5 de "Como testar", na demonstração: marcar, criar, mudar, pausar e apagar um hábito, a chave da aba Conta e os quatro temas.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { abreAba } from '../../app/casca/navegacao.js';
import { TEMAS } from '../../app/pecas/temas.js';
import { noutroApp } from '../apoio/outro-app.js';
import { abreApp } from '../apoio/pagina.js';

/** Sábado, 24 de outubro de 2026. */
const HOJE = '2026-10-24', ONTEM = '2026-10-23', EXEMPLO = 'ler-de-exemplo';
let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const ajustes = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo')).settings;
const marcas = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo:habitos')).marcas;
const idDe = (nome) => Object.entries(ajustes().habitos).find(([, habito]) => habito.nome?.valor === nome)[0];
const daTela = (acao) => pagina.acha('app').elementos.filter(({ atributos }) => atributos['data-a'] === acao);
const ligados = (acao, estado) => daTela(acao).filter(({ atributos }) => atributos[estado] === 'true').map(({ atributos }) => atributos['aria-label']);
const abreLista = async () => {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-habitos');
};

before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });
beforeEach(async () => {
  abreAba('hoje');
  await pagina.passa(500);
});

test('passo 2: o hábito fica logo abaixo da fileira, um toque sobe a conta da semana e outro desfaz', async () => {
  mostra('Mais Fiz algo Ler 10 páginas 3 de 7 D S T Q Q S S');
  assert.match(pagina.html, /data-a="marca-habito"[^>]*aria-pressed="false"><svg class="kilo kilo--lendo"/);
  await pagina.toca('marca-habito');
  mostra('Ler 10 páginas 4 de 7');
  assert.match(pagina.html, /data-a="marca-habito"[^>]*aria-pressed="true"/);
  await pagina.toca('marca-habito');
  mostra('Ler 10 páginas 3 de 7');
  assert.equal(marcas()[HOJE][EXEMPLO].feito, false);
});

test('na demonstração o hábito aparece a qualquer hora, e quem não tem hábito não vê nada ali', () => {
  for (const [hora, conta] of [['0, 4', '3 de 7'], ['23, 50', '3 de 7']]) assert.ok(noutroApp('?demo', hora, [])[0].includes(`Ler 10 páginas ${conta}`), hora);
  const semHabito = noutroApp('?demo=conta-nova', '9', [])[0];
  assert.match(semHabito, /Mais Fiz algo Ver o treino de exemplo/);
});

test('passo 3: a tela nova vem como o desenho, e pede o nome e pelo menos um dia', async () => {
  await pagina.toca('nova-atividade');
  await pagina.toca('cria-um-habito');
  mostra('Voltar Me conta. Eu marco com você! Qual hábito? Que Kilo aparece? Quais dias? D S T Q Q S S Criar');
  naoMostra('Pausar', 'Apagar', 'Ontem');
  assert.deepEqual([ligados('cara-do-habito', 'aria-checked'), ligados('dia-do-habito', 'aria-pressed')], [['Ler'], ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta']]);
  assert.deepEqual(daTela('cara-do-habito').map(({ atributos }) => atributos['aria-label']), ['Ler', 'Calma', 'Corpo', 'Lazer']);
  await pagina.tocaComCalma('guarda-habito');
  assert.equal(pagina.aviso, 'Escreve qual é o hábito.');
  await pagina.escreve('nome-do-habito', 'Meditar <já>');
  for (const v of [1, 2, 3, 4, 5]) await pagina.toca('dia-do-habito', { v });
  await pagina.toca('guarda-habito');
  assert.equal(pagina.aviso, 'Escolhe pelo menos um dia.');
  await pagina.toca('cara-do-habito', { v: 'calma' });
  await pagina.toca('dia-do-habito', { v: 6 });
  assert.match(pagina.html, /kilo--medita"[^>]*><g class="k-halo-que-abre">.*?<g class="k-cai">/s);
  await pagina.toca('guarda-habito');
  assert.equal(pagina.aviso, 'Hábito criado!');
  mostra('Ler 10 páginas 3 de 7 Meditar <já> 0 de 1 D S T');
  assert.doesNotMatch(pagina.html, /<já>/);
});

test('fora dos dias escolhidos, o hábito criado não aparece hoje, e o app explica', async () => {
  await pagina.toca('nova-atividade');
  await pagina.toca('cria-um-habito');
  await pagina.escreve('nome-do-habito', 'Alongar');
  await pagina.tocaComCalma('guarda-habito');
  assert.equal(pagina.aviso, 'Hábito criado! Ele aparece nos dias que você escolheu.');
  naoMostra('Alongar');
});

test('passo 3: a lista tem todos, e mudar o nome aparece na tela Hoje', async () => {
  await abreLista();
  mostra('Voltar Meus hábitos Ler 10 páginas Todo dia Meditar <já> Só sábado Alongar Seg, ter, qua, qui e sex');
  assert.equal(pagina.tem('cria-um-habito'), false);
  await pagina.toca('abre-habito', { h: idDe('Meditar <já>') });
  mostra('Salvar Pausar Apagar');
  assert.equal(pagina.acha('nome-do-habito').atributos.value, 'Meditar <já>');
  await pagina.escreve('nome-do-habito', 'Meditar 5 min');
  await pagina.toca('guarda-habito');
  assert.equal(pagina.aviso, 'Hábito salvo.');
  mostra('Meus hábitos', 'Meditar 5 min Só sábado');
  await pagina.tocaComCalma('sai-dos-habitos');
  mostra('No que eu te ajudo?', 'Hábitos 3 hábitos');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Meditar 5 min 0 de 1');
});

test('passo 3: pausado some da tela Hoje e continua na lista. Retomado, volta com as marcas', async () => {
  await pagina.toca('marca-habito', { h: idDe('Meditar 5 min') });
  await abreLista();
  await pagina.toca('abre-habito', { h: idDe('Meditar 5 min') });
  await pagina.toca('pausa-habito');
  mostra('Salvar Retomar Apagar');
  await pagina.toca('sai-do-habito');
  mostra('Meditar 5 min Pausado');
  await pagina.toca('sai-dos-habitos');
  await pagina.toca('aba', { v: 'hoje' });
  naoMostra('Meditar 5 min');
  await pagina.toca('nova-atividade');
  await pagina.toca('abre-habitos');
  await pagina.toca('abre-habito', { h: idDe('Meditar 5 min') });
  await pagina.toca('pausa-habito');
  await pagina.toca('sai-do-habito');
  await pagina.toca('sai-dos-habitos');
  mostra('Criar um hábito Meus hábitos');
  await pagina.toca('sai-das-atividades');
  mostra('Meditar 5 min 1 de 1');
});

test('"Ontem" marca e desmarca o dia anterior, e só aparece se ele era um dos escolhidos', async () => {
  await abreLista();
  await pagina.toca('abre-habito', { h: EXEMPLO });
  assert.match(pagina.html, /data-a="marca-ontem"[^>]*aria-pressed="true"/, 'a sexta do exemplo já estava feita');
  await pagina.toca('marca-ontem');
  assert.match(pagina.html, /data-a="marca-ontem"[^>]*aria-pressed="false"/);
  assert.equal(marcas()[ONTEM][EXEMPLO].feito, false);
  await pagina.toca('marca-ontem');
  assert.equal(marcas()[ONTEM][EXEMPLO].feito, true);
  await pagina.toca('sai-do-habito');
  await pagina.toca('abre-habito', { h: idDe('Meditar 5 min') });
  assert.equal(pagina.tem('marca-ontem'), false);
});

test('passo 3: apagar pergunta antes e oferece pausar. Apagado de vez, some de tudo com as marcas', async () => {
  const id = idDe('Meditar 5 min');
  await abreLista();
  await pagina.toca('abre-habito', { h: id });
  await pagina.toca('apaga-habito');
  mostra('Apagar este hábito? Meditar 5 min sai de todos os seus aparelhos, com todas as marcas. Não dá para desfazer.', 'Só pausar Apagar de vez Voltar');
  await pagina.toca('fecha-folha', {}, -1);
  assert.ok(ajustes().habitos[id].nome, 'voltar não apaga');
  await pagina.toca('apaga-habito');
  await pagina.toca('pausa-em-vez');
  mostra('Salvar Retomar Apagar');
  await pagina.toca('apaga-habito');
  mostra('Ele já está pausado, com as marcas guardadas. Deixar pausado Apagar de vez');
  await pagina.toca('apaga-de-vez');
  assert.equal(pagina.aviso, 'Hábito apagado.');
  mostra('Meus hábitos Ler 10 páginas Todo dia Alongar');
  naoMostra('Meditar');
  assert.deepEqual(ajustes().habitos[id], { apagado: true });
  assert.ok(!JSON.stringify(marcas()).includes(id));
});

test('passo 4: a chave desligada esconde todos sem apagar nem pausar, e a linha continua abrindo a lista', async () => {
  const antes = JSON.stringify([ajustes().habitos, marcas()]);
  await pagina.toca('aba', { v: 'cuidados' });
  mostra('Hábitos 2 hábitos');
  assert.equal(daTela('liga-habitos')[0].atributos['aria-checked'], 'true');
  await pagina.toca('liga-habitos');
  await pagina.toca('aba', { v: 'hoje' });
  naoMostra('Ler 10 páginas');
  await abreLista();
  mostra('Ler 10 páginas Todo dia Alongar');
  await pagina.toca('sai-dos-habitos');
  await pagina.toca('liga-habitos');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Ler 10 páginas 3 de 7');
  assert.equal(JSON.stringify([ajustes().habitos, marcas()]), antes);
});

test('passo 5: as telas novas usam só cores com nome, e trocar o tema no meio não estraga nenhuma', async () => {
  const caminho = [['nova-atividade'], ['escolhe-atividade', { v: 'Corrida' }], ['sai-da-atividade'], ['cria-um-habito'], ['sai-do-habito'], ['abre-habitos'], ['abre-habito', { h: EXEMPLO }], ['apaga-habito']];
  for (const [tema] of TEMAS) {
    await pagina.toca('aba', { v: 'cuidados' });
    await pagina.toca('abre-temas');
    await pagina.toca('prova-tema', { v: tema });
    await pagina.toca('usa-tema');
    await pagina.toca('aba', { v: 'hoje' });
    for (const [toque, dados] of caminho) {
      await pagina.tocaComCalma(toque, dados);
      assert.equal(document.documentElement.dataset.theme, tema, toque);
      assert.doesNotMatch(pagina.html, /#[0-9a-f]{6}|undefined|NaN|null/, `${tema}: ${toque}`);
    }
    await pagina.toca('fecha-folha');
    abreAba('hoje');
  }
});

test('sem nenhum hábito, a lista oferece criar o primeiro, e criar com a chave desligada liga ela', async () => {
  await abreLista();
  for (const id of [EXEMPLO, idDe('Alongar')]) {
    await pagina.tocaComCalma('abre-habito', { h: id });
    await pagina.toca('apaga-habito');
    await pagina.toca('apaga-de-vez');
  }
  await pagina.tocaComCalma('sai-dos-habitos');
  mostra('Hábitos Nenhum ainda');
  await pagina.toca('liga-habitos');
  await pagina.toca('abre-habitos');
  mostra('Bora criar o primeiro?', 'Criar um hábito');
  await pagina.toca('cria-um-habito');
  await pagina.escreve('nome-do-habito', 'Dançar');
  await pagina.tocaComCalma('dia-do-habito', { v: 6 });
  await pagina.toca('guarda-habito');
  mostra('Dançar 0 de 1');
  assert.equal(ajustes().habitosLigados.valor, true);
});

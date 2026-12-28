// Os passos 1, 2 e 3 de "Como testar", nas demonstrações.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { noutroApp } from '../apoio/outro-app.js';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const guardadas = () => Object.values(JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-comida-livre:comida')).comidas)[0];
/** Só os botões da tela, sem a escolha da refeição. */
const marcados = () => [...pagina.html.split('kilo--come')[1].matchAll(/data-v="([\w-]+)" aria-pressed="true"/g)].map(([, valor]) => valor);

before(async () => { pagina = await abreApp({ busca: '?demo=comida-livre' }); });

test('passo 1: na primeira vez aparece a pergunta, e quem volta sem responder vê ela de novo', async () => {
  mostra('Água 4 de 8 Comida 0 de 4 Mais');
  await pagina.toca('abre-comida');
  mostra('Voltar Você já segue uma dieta? Se já tem a sua, coloca aqui. Eu sigo ela com você. Tenho a minha Não tenho, só vou anotar Dá para mudar quando quiser.');
  assert.match(pagina.html, /kilo--cozinha/);
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-comida');
  mostra('Você já segue uma dieta?');
});

test('passo 1: "Não tenho" vai direto para anotar, sem nada marcado', async () => {
  await pagina.toca('nao-tenho-dieta');
  mostra('Hoje Comida de hoje Ontem Café Almoço Lanche Janta Como foi o café?', 'Caprichei', 'Normal', 'Besteira Não comi No prato teve Proteína Salada Fruta Arroz e feijão Doce Já sigo uma dieta Anotar');
  assert.deepEqual(marcados(), []);
  await pagina.tocaComCalma('anota-refeicao');
  assert.equal(pagina.aviso, 'Escolhe como foi.');
  assert.equal(pagina.aparelho.getItem('bloquinho:u:demo-comida-livre:comida').includes('quando'), false, 'nada foi anotado');
});

test('passo 1: o almoço com Caprichei e Proteína deixa a barriga feliz', async () => {
  await pagina.toca('escolhe-refeicao', { v: 'almoco' });
  mostra('Como foi o almoço?');
  await pagina.toca('como-foi', { v: 'caprichei' });
  await pagina.toca('no-prato', { v: 'proteina' });
  assert.deepEqual(marcados(), ['caprichei', 'proteina']);
  await pagina.toca('anota-refeicao');
  mostra('Hoje 1 de 4 Ontem Teve proteína! Barriga feliz.', 'Café Anotar Almoço Caprichei Lanche Anotar Janta Anotar Já sigo uma dieta Pronto');
  assert.match(pagina.html, /kilo--satisfeito/);
  await pagina.toca('volta-para-hoje');
  mostra('1 de 4 Ontem', 'Pronto');
});

test('passo 1: com "Não comi", "No prato teve" some', async () => {
  await pagina.tocaComCalma('abre-refeicao', { v: 'lanche' });
  await pagina.toca('no-prato', { v: 'doce' });
  await pagina.toca('como-foi', { v: 'nada' });
  naoMostra('No prato teve', 'Proteína');
  await pagina.toca('anota-refeicao');
  mostra('Anotado! Falta o café.', 'Lanche Não comi');
  assert.deepEqual(guardadas().lanche.prato, []);
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Comida 2 de 4');
});

test('a pergunta não volta, e com algo anotado a Comida abre na lista do dia', async () => {
  await pagina.toca('abre-comida');
  mostra('2 de 4 Ontem Falta o café.');
});

test('tocar numa anotada abre a resposta, para trocar ou deixar sem anotar com um segundo toque', async () => {
  await pagina.toca('abre-refeicao', { v: 'almoco' });
  assert.deepEqual(marcados(), ['caprichei', 'proteina']);
  await pagina.toca('como-foi', { v: 'besteira' });
  await pagina.toca('anota-refeicao');
  mostra('Acontece! Tá anotado.', 'Almoço Besteira');
  await pagina.tocaComCalma('abre-refeicao', { v: 'almoco' });
  await pagina.toca('deixa-sem-anotar');
  assert.ok(guardadas().almoco.como, 'o primeiro toque só pergunta');
  await pagina.toca('deixa-sem-anotar');
  assert.equal(pagina.aviso, 'Ficou sem anotar.');
  mostra('1 de 4', 'Almoço Anotar');
  assert.deepEqual(Object.keys(guardadas().almoco).sort(), ['apagada', 'quando'], 'a resposta não fica guardada');
});

test('o que a pessoa marcou numa refeição espera enquanto ela olha outra', async () => {
  await pagina.tocaComCalma('abre-refeicao', { v: 'cafe' });
  await pagina.toca('como-foi', { v: 'normal' });
  await pagina.toca('escolhe-refeicao', { v: 'janta' });
  mostra('Como foi a janta?');
  assert.deepEqual(marcados(), []);
  await pagina.toca('escolhe-refeicao', { v: 'cafe' });
  assert.deepEqual(marcados(), ['normal']);
});

test('à meia-noite, quem estava marcando termina no dia em que começou, e quem não estava passa para hoje', async () => {
  await pagina.passa(5 * 3600e3);
  await pagina.toca('anota-refeicao');
  mostra('Hoje Comida de ontem', 'Café Normal', 'Lanche Não comi');
  await pagina.tocaComCalma('abre-comida');
  mostra('Comida de hoje', 'Como foi o café?');
  await pagina.passa(24 * 3600e3);
  await pagina.toca('escolhe-refeicao', { v: 'janta' });
  mostra('Comida de hoje', 'Como foi o café?');
  assert.deepEqual(Object.keys(JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-comida-livre:comida')).comidas), ['2026-10-24']);
});

const DIETA = '?demo=comida-dieta', abre = ['abre-comida', {}], lanche = ['abre-refeicao', { v: 'lanche' }];

test('passo 2: com dieta, a lista abre marcada, e o botão acompanha', () => {
  const [hoje, doDia, comLista, umaAMenos, ...resto] = noutroApp(DIETA, '19', [abre, lanche, ...[0, 1, 2, 3].map((i) => ['marca-alimento', { i }])]);
  assert.match(hoje, /Água 4 de 8 Comida 2 de 4/);
  assert.match(doDia, /2 de 4 Ontem Falta o lanche\. Café Comi tudo Almoço Pizza, 2 fatias Lanche Anotar Janta Anotar Mudar a dieta Pronto/);
  assert.match(comLista, /Seu lanche Desmarca o que não comeu\. Iogurte 1 pote Aveia 2 colheres Maçã 1 unidade Castanhas 1 punhado Comi outra coisa Comi tudo! Mudar a dieta/);
  assert.match(umaAMenos, /Comi outra coisa Comi 3 de 4 Mudar/);
  assert.match(resto.at(-1), /Comi outra coisa Não comi Mudar/);
});

test('passo 2: "Comi outra coisa" pede o que foi. A demonstração abre no mesmo ponto a qualquer hora', () => {
  const vistos = noutroApp(DIETA, '9', [abre, lanche, ['comi-outra-coisa', {}], ['anota-outra-coisa', {}], ['volta-da-outra', {}]]);
  assert.match(vistos[3], /Voltar Lanche Acontece! Anota e segue\. .*O que você comeu\? E o lanche da dieta\? No lugar dele Além dele Anotar/);
  assert.equal(vistos[4], vistos[3], 'sem escrever nada, não anota');
  assert.match(vistos[5], /Comi tudo!/);
  for (const hora of ['0, 4', '23, 50']) {
    assert.match(noutroApp(DIETA, hora, [])[0], /Bora! Água 4 de 8 Comida 2 de 4 Mais/, hora);
    assert.match(noutroApp('?demo=comida-livre', hora, [])[0], /Bora! Água 4 de 8 Comida 0 de 4 Mais/, hora);
    assert.match(noutroApp('?demo=comida-quase', hora, [])[0], /Feito! Agora descansa\. .*Água 8 de 8 Comida 3 de 4 Mais/, hora);
  }
});

test('passo 3: a refeição que falta, com "Besteira", completa o dia, e a frase cita só o que está ligado', () => {
  const toques = [abre, ['abre-refeicao', { v: 'janta' }], ['como-foi', { v: 'besteira' }], ['anota-refeicao', {}]];
  assert.match(noutroApp('?demo=comida-quase', '19', toques).at(-1), /4 de 4 Ontem Acontece! Tá anotado\./);
});

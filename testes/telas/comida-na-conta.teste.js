// Os passos 4, 5 e 6 de "Como testar", na conta da pessoa: colar a dieta, duas abas sem internet, ontem, a chave, os temas e sair da conta.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreAba } from '../apoio/abas.js';
import { exercicio } from '../apoio/caderno.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = 'ana@teste.app', BIA = 'bia@teste.app', HOJE = '2026-10-24', ONTEM = '2026-10-23', banco = criaBanco();
const COLADA = 'Ovo mexido, 2 unidades\n\nPão integral, 2 fatias\nBanana';
let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const naConta = (dia = HOJE) => banco.tabelas.cuidados.find((linha) => linha.user_id === 'pessoa-1' && linha.dia === dia)?.comida ?? {};
const daAna = (nome) => pagina.aparelho.getItem(`bloquinho:u:pessoa-1:${nome}`);
const anotadas = () => JSON.stringify(JSON.parse(daAna('comida')).comidas);

async function entra(email) {
  await pagina.escreve('email', email);
  await pagina.escreve('senha', 'segredo');
  await pagina.envia('entrar');
  await pagina.passa(1000);
}
async function abreConta() {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
}
async function sai() {
  await abreConta();
  await pagina.toca('sai-da-conta');
  await pagina.toca('sai-da-conta');
  await pagina.passa(5000);
}

before(async () => {
  for (const email of [ANA, BIA]) banco.criaConta(email, 'segredo');
  banco.tabelas.workouts.push({ tenant_id: 'caderno-1', id: 'peito', name: 'Peito', position: 0, example: false });
  const { id, name, tech, blocks, reps, rest, goal } = exercicio();
  banco.tabelas.exercises.push({ tenant_id: 'caderno-1', id, workout_id: 'peito', name, tech, blocks, reps, rest, goal, position: 0 });
  pagina = await abreApp({ supabase: criaSupabaseFalso(banco) });
  await entra(ANA);
});

test('passo 4: a dieta colada vira um alimento por linha, e a pessoa confere antes de guardar', async () => {
  await pagina.toca('abre-comida');
  await pagina.toca('tenho-dieta');
  mostra('Sua dieta', 'Seu café', 'Nada aqui ainda');
  naoMostra('Parar de seguir');
  await pagina.tocaComCalma('guarda-dieta');
  assert.equal(pagina.aviso, 'Põe pelo menos um alimento.');
  await pagina.toca('poe-alimentos');
  mostra('Voltar Café Escreve ou cola aqui!', 'Um alimento por linha', 'Eu separo o nome da quantidade. Pôr no café');
  await pagina.toca('junta-alimentos');
  assert.equal(pagina.aviso, 'Escreve pelo menos um alimento.');
  await pagina.escreve('alimentos', COLADA);
  await pagina.toca('junta-alimentos');
  mostra('Ovo mexido 2 unidades Pão integral 2 fatias Banana Pôr ou colar alimentos');
  await pagina.passa(1000);
  assert.equal(banco.perfis[0].settings.dieta, undefined, 'ainda não guardou');
  await pagina.toca('poe-alimentos');
  await pagina.escreve('alimentos', 'Doce, 1\n<img src=x>');
  await pagina.toca('junta-alimentos');
  mostra('Banana Doce 1 <img src=x>');
  assert.doesNotMatch(pagina.html, /<img/);
  await pagina.tocaComCalma('tira-alimento', { i: 4 });
  await pagina.toca('tira-alimento', { i: 3 });
  await pagina.toca('guarda-dieta');
  mostra('Seu café Desmarca o que não comeu. Ovo mexido 2 unidades Pão integral 2 fatias Banana Comi outra coisa Comi tudo!');
  await pagina.passa(1000);
  assert.deepEqual(banco.perfis[0].settings.dieta.cafe.alimentos.map(({ nome }) => nome), ['Ovo mexido', 'Pão integral', 'Banana']);
});

test('passo 4: mudar a lista não muda o café anotado, e quem mexeu confirma antes de sair sem guardar', async () => {
  await pagina.toca('anota-refeicao');
  mostra('1 de 4 Ontem Anotado! Falta o almoço. Café Comi tudo');
  const antes = anotadas();
  await pagina.tocaComCalma('abre-dieta');
  await pagina.tocaComCalma('tira-alimento', { i: 1 });
  await pagina.toca('sai-da-dieta');
  assert.equal(pagina.acha('app').elementos.find(({ dataset }) => dataset.a === 'sai-da-dieta').textContent, 'Sair sem guardar?');
  await pagina.toca('guarda-dieta');
  assert.equal(anotadas(), antes);
  await pagina.tocaComCalma('abre-refeicao', { v: 'cafe' });
  mostra('Ovo mexido 2 unidades Pão integral 2 fatias Banana');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-comida');
});

test('passo 4: "Parar de seguir" não perde a lista, e "Já sigo uma dieta" traz ela como estava', async () => {
  await pagina.toca('abre-dieta');
  await pagina.tocaComCalma('para-de-seguir');
  mostra('Café Comi tudo', 'Já sigo uma dieta Pronto');
  await pagina.tocaComCalma('comida-de-ontem');
  mostra('Como foi o café?');
  await pagina.toca('ja-sigo-dieta');
  mostra('Sua dieta', 'Ovo mexido 2 unidades Banana Pôr', 'Parar de seguir');
  await pagina.tocaComCalma('sai-da-dieta');
  mostra('Comida de ontem', 'Seu café Desmarca o que não comeu. Ovo mexido 2 unidades Banana Comi outra');
});

test('passo 5: sem internet e em duas abas, o café numa e o almoço na outra aparecem nas duas e sobem', async () => {
  banco.semInternet = true;
  const outra = await abreAba({ id: 'pessoa-1', email: ANA });
  await pagina.tocaComCalma('abre-comida');
  outra.anotaRefeicao(HOJE, 'almoco', { como: 'normal', prato: [] });
  pagina.avisa('storage', { key: 'bloquinho' });
  await pagina.passa(1);
  mostra('2 de 4', 'Almoço Normal');
  await pagina.toca('abre-refeicao', { v: 'lanche' });
  await pagina.toca('como-foi', { v: 'caprichei' });
  outra.anotaRefeicao(HOJE, 'lanche', { como: 'nada', prato: [] });
  pagina.avisa('storage', { key: 'bloquinho' });
  await pagina.passa(5);
  await pagina.toca('anota-refeicao');
  mostra('3 de 4', 'Lanche Caprichei');
  outra.recebeCuidados();
  assert.equal(outra.caderno.comidas[HOJE].lanche.como, 'caprichei', 'vale a última');
  outra.fecha();
  assert.deepEqual(Object.keys(naConta()), ['cafe']);
  banco.semInternet = false;
  pagina.avisa('online');
  await pagina.passa(1000);
  assert.deepEqual(Object.keys(naConta()).sort(), ['almoco', 'cafe', 'lanche']);
});

test('passo 6: "Ontem" troca uma refeição do dia anterior, e "Hoje" volta', async () => {
  await pagina.tocaComCalma('comida-de-ontem');
  mostra('Hoje Comida de ontem');
  assert.equal(pagina.tem('comida-de-ontem'), false, 'não vai para dias mais antigos');
  await pagina.toca('anota-refeicao');
  mostra('Comida de ontem Anotado! Café Comi tudo');
  await pagina.tocaComCalma('abre-refeicao', { v: 'cafe' });
  await pagina.toca('marca-alimento', { i: 0 });
  await pagina.toca('anota-refeicao');
  mostra('Café Comi 1 de 2');
  await pagina.passa(1000);
  assert.equal(naConta(ONTEM).cafe.lista.length, 2);
  await pagina.toca('abre-comida');
  mostra('3 de 4');
  await pagina.toca('volta-para-hoje');
});

test('passo 6: desligada, a Comida some da tela Hoje sem apagar nada. Ligada de novo, volta como estava', async () => {
  const antes = anotadas();
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('liga-comida');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Água 0 de 8 Sono 0 h Mais');
  await pagina.passa(1000);
  assert.deepEqual([banco.perfis[0].settings.comidaLigada.valor, anotadas()], [false, antes]);
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('liga-comida');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Comida 3 de 4');
});

test('se outro aparelho desliga a Comida com a tela dela aberta, a pessoa volta para Hoje', async () => {
  for (const abre of [['abre-comida'], ['abre-comida', 'abre-dieta'], ['abre-comida', 'abre-dieta', 'poe-alimentos']]) {
    for (const acao of abre) await pagina.tocaComCalma(acao);
    const liga = async (valor) => {
      await pagina.passa(1000);
      banco.perfis[0].settings = { ...banco.perfis[0].settings, comidaLigada: { valor, quando: Date.now() } };
      await pagina.passa(61e3);
      pagina.avisa('visibilitychange');
      await pagina.passa(1000);
    };
    await liga(false);
    mostra('Hoje é dia de peito. Bora?');
    await liga(true);
    mostra('Comida 3 de 4');
  }
});

test('sem subir, as refeições e a dieta não mudam o aviso ao sair, a outra conta não vê, e elas sobem na volta', async () => {
  banco.semInternet = true;
  await pagina.toca('abre-comida');
  await pagina.toca('abre-refeicao', { v: 'janta' });
  await pagina.toca('como-foi', { v: 'besteira' });
  await pagina.toca('anota-refeicao');
  await pagina.tocaComCalma('abre-dieta');
  await pagina.toca('refeicao-da-dieta', { v: 'janta' });
  await pagina.toca('poe-alimentos');
  await pagina.escreve('alimentos', 'Sopa');
  await pagina.toca('junta-alimentos');
  await pagina.tocaComCalma('guarda-dieta');
  await pagina.tocaComCalma('volta-para-hoje');
  await abreConta();
  const botao = pagina.acha('app').elementos.find(({ dataset }) => dataset.a === 'sai-da-conta');
  await pagina.toca('sai-da-conta');
  assert.equal(botao.textContent, 'Toca de novo pra sair');
  await pagina.toca('sai-da-conta');
  await pagina.passa(5000);
  assert.equal(pagina.aviso, 'Você saiu da conta.');
  assert.equal(pagina.aparelho.getItem('bloquinho:u:pessoa-1'), null, 'os treinos saem, como sempre');
  assert.ok(daAna('comida') && daAna('dieta'), 'esperam no aparelho');
  banco.semInternet = false;
  await entra(BIA);
  mostra('Comida 0 de 4');
  await pagina.toca('abre-comida');
  mostra('Você já segue uma dieta?');
  await pagina.toca('volta-para-hoje');
  await sai();
  await entra(ANA);
  mostra('Comida 4 de 4');
  await pagina.passa(2000);
  assert.deepEqual([naConta().janta.como, banco.perfis[0].settings.dieta.janta.alimentos], ['besteira', [{ quanto: '', nome: 'Sopa' }]]);
  await pagina.toca('abre-comida');
  naoMostra('Você já segue uma dieta?');
  await pagina.toca('volta-para-hoje');
  await sai();
  assert.deepEqual([daAna('comida'), daAna('dieta')], [null, null], 'tudo subiu, e nada fica');
});

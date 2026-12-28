// As refeições e a dieta entre abas, aparelhos e contas: juntam-se por refeição, e nada se perde. A conta é de mentira e mora na memória.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, leObjeto } from '../../app/dados/aparelho.js';
import { REFEICOES, anotada, comidaLigada, resumoDaRefeicao } from '../../app/nucleo/comida.js';
import { diasDeDieta, listasDaDieta, segueDieta } from '../../app/nucleo/dieta.js';
import { refeicaoDaFome } from '../../app/nucleo/fome.js';
import { abreAba } from '../apoio/abas.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = { id: 'pessoa-1', email: 'ana@teste.app' }, BIA = { id: 'pessoa-2', email: 'bia@teste.app' };
const HOJE = '2026-10-24', ONTEM = '2026-10-23', SEMANA_PASSADA = '2026-10-17', INICIO = new Date(2026, 9, 24, 10).getTime();
const foi = (como) => ({ como, prato: [] }), so = (nome) => [{ nome, quanto: '' }];
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
mock.timers.enable({ apis: ['setTimeout', 'Date'], now: INICIO });
let banco, celular, tablet, abertas = [];

const usa = (aparelho) => { globalThis.localStorage = aparelho; };
async function passa(ms = 1000) {
  mock.timers.tick(ms);
  for (let i = 0; i < 40; i++) await new Promise((pronto) => setImmediate(pronto));
}
async function abre(aparelho, pessoa = ANA) {
  usa(aparelho);
  const aba = await abreAba(pessoa);
  aba.trocaDosCuidados.comeca(pessoa.id, () => {});
  abertas.push(aba);
  await passa(1);
  return aba;
}
async function troca(aparelho, aba) {
  usa(aparelho);
  aba.trocaDosCuidados.agenda(0);
  await passa(1);
}
/** As refeições do dia em poucas palavras, na ordem: ['Normal', null, null, null]. */
const doDia = ({ caderno }, dia = HOJE) => REFEICOES.map(({ id }) => anotada(caderno, dia, id)).map((refeicao) => refeicao && resumoDaRefeicao(refeicao));
const linhaDe = (dia = HOJE, { id } = ANA) => banco.tabelas.cuidados.find((linha) => linha.user_id === id && linha.dia === dia);
const naConta = (dia, pessoa) => doDia({ caderno: { comidas: { [HOJE]: linhaDe(dia, pessoa)?.comida ?? {} } } });
const nomes = ({ caderno }) => Object.values(listasDaDieta(caderno)).map((alimentos) => alimentos.map(({ nome }) => nome).join());
/** Guarda a dieta trocando só estas refeições. */
const mudaDieta = (aba, novas) => {
  const antes = listasDaDieta(aba.caderno);
  aba.guardaDieta({ ...antes, ...novas }, antes);
};

beforeEach(() => {
  mock.timers.setTime(INICIO);
  define('navigator', { onLine: true });
  abertas.forEach((aba) => aba.fecha());
  abertas = [];
  banco = criaBanco();
  for (const { email } of [ANA, BIA]) banco.criaConta(email, 'segredo');
  globalThis.supabase = criaSupabaseFalso(banco);
  [celular, tablet] = [criaAparelho(), criaAparelho()];
});

test('sem internet, o café num aparelho e o almoço no outro viram os dois nos dois', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  banco.semInternet = true;
  usa(celular);
  uma.anotaRefeicao(HOJE, 'cafe', foi('normal'));
  uma.bebeCopos(HOJE, 2);
  usa(tablet);
  outra.anotaRefeicao(HOJE, 'almoco', foi('besteira'));
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(tablet, outra);
  await troca(celular, uma);
  for (const aba of [uma, outra]) assert.deepEqual(doDia(aba), ['Normal', 'Besteira', null, null]);
  assert.equal(Object.values(linhaDe().agua)[0], 2, 'a água da mesma linha continua');
});

test('a mesma refeição nos dois fica com a última, mesmo que a mais antiga suba depois. Apagada por último, fica sem anotar', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  banco.semInternet = true;
  usa(celular);
  uma.anotaRefeicao(HOJE, 'cafe', foi('besteira'));
  uma.anotaRefeicao(HOJE, 'janta', foi('besteira'));
  await passa(1000);
  usa(tablet);
  outra.anotaRefeicao(HOJE, 'cafe', foi('caprichei'));
  outra.deixaSemAnotar(HOJE, 'janta');
  banco.semInternet = false;
  await troca(tablet, outra);
  await troca(celular, uma);
  await troca(tablet, outra);
  for (const aba of [uma, outra]) assert.deepEqual(doDia(aba), ['Caprichei', null, null, null]);
  assert.doesNotMatch(JSON.stringify([linhaDe().comida, leObjeto(NOMES.comida(ANA.id))]), /besteira/, 'a resposta antiga não fica guardada');
});

test('dois aparelhos gravam a mesma linha ao mesmo tempo, e nenhuma refeição se perde', async () => {
  const uma = await abre(celular);
  uma.anotaRefeicao(HOJE, 'cafe', foi('normal'));
  banco.antesDe = async ({ tabela, acao }) => {
    if (tabela !== 'cuidados' || acao !== 'poe') return;
    banco.antesDe = () => {};
    banco.tabelas.cuidados.push({ user_id: ANA.id, dia: HOJE, agua: {}, sono: null, comida: { almoco: { ...foi('nada'), quando: 5 } }, updated_at: 'a-do-tablet' });
  };
  await troca(celular, uma);
  assert.deepEqual(naConta(), [null, 'Não comi', null, null], 'não passou por cima');
  await passa(1000);
  assert.deepEqual([naConta(), doDia(uma)], [['Normal', 'Não comi', null, null], ['Normal', 'Não comi', null, null]]);
});

test('o sono e a comida sobem na mesma linha, e um não desfaz o outro', async () => {
  const uma = await abre(celular);
  uma.anotaSono({ deitou: INICIO - 3600e3, acordou: INICIO }, null);
  uma.anotaRefeicao(HOJE, 'cafe', foi('normal'));
  await troca(celular, uma);
  assert.deepEqual([Object.keys(linhaDe().sono).length, naConta()], [1, ['Normal', null, null, null]]);
});

test('em duas abas sem internet, cada uma vê a da outra, e vale a última', async () => {
  const uma = await abre(celular), outra = await abre(celular);
  banco.semInternet = true;
  uma.anotaRefeicao(HOJE, 'cafe', foi('normal'));
  outra.anotaRefeicao(HOJE, 'almoco', foi('caprichei'));
  outra.anotaRefeicao(HOJE, 'cafe', foi('nada')); // no mesmo instante, e ainda assim é a última
  assert.equal(uma.recebeCuidados(), true);
  for (const aba of [uma, outra]) assert.deepEqual(doDia(aba), ['Não comi', 'Caprichei', null, null]);
  banco.semInternet = false;
  await troca(celular, uma);
  assert.deepEqual(naConta(), ['Não comi', 'Caprichei', null, null]);
});

test('quem sai com refeições por subir deixa elas separadas: outra conta não vê, e elas sobem na volta', async () => {
  const daAna = await abre(celular);
  banco.semInternet = true;
  daAna.anotaRefeicao(HOJE, 'cafe', foi('normal'));
  daAna.limpaCuidados();
  daAna.fecha();
  banco.semInternet = false;
  const daBia = await abre(celular, BIA);
  assert.deepEqual([doDia(daBia), linhaDe(HOJE, BIA)], [[null, null, null, null], undefined]);
  daBia.fecha();
  const deVolta = await abre(celular);
  assert.deepEqual([doDia(deVolta)[0], naConta()[0]], ['Normal', 'Normal']);
  deVolta.limpaCuidados();
  assert.equal(celular.dados.has(NOMES.comida(ANA.id)), false, 'o que já subiu sai do aparelho');
});

test('os dias velhos sobem e continuam no aparelho, para o Calendário abrir sem internet', async () => {
  const uma = await abre(celular);
  banco.semInternet = true;
  uma.anotaRefeicao(SEMANA_PASSADA, 'cafe', foi('normal'));
  uma.anotaRefeicao(ONTEM, 'cafe', foi('normal'));
  uma.fecha();
  const nova = await abre(celular);
  banco.semInternet = false;
  await troca(celular, nova);
  nova.fecha();
  assert.equal(naConta(SEMANA_PASSADA)[0], 'Normal');
  assert.deepEqual(Object.keys((await abre(celular)).caderno.comidas).sort(), [SEMANA_PASSADA, ONTEM]);
});

test('os últimos 7 dias ficam no aparelho e vêm da conta, para o Kilo saber se a pessoa ainda anota a comida', async () => {
  const HA_6_DIAS = '2026-10-18', uma = await abre(celular);
  uma.anotaRefeicao(HA_6_DIAS, 'janta', foi('normal'));
  await troca(celular, uma);
  uma.fecha();
  assert.equal(doDia(await abre(celular), HA_6_DIAS)[3], 'Normal');
  const outra = await abre(tablet);
  assert.deepEqual([doDia(outra, HA_6_DIAS)[3], refeicaoDaFome(outra.caderno, new Date(2026, 9, 24, 12).getTime()).id], ['Normal', 'almoco']);
});

test('sem a tabela no banco e sem lugar no aparelho, avisa e não derruba nada', async () => {
  banco.semCuidados = true;
  const uma = await abre(celular);
  let avisou = 0;
  uma.quandoCuidar(() => {}, () => { avisou += 1; });
  celular.setItem = () => { throw new Error('QuotaExceededError'); };
  uma.anotaRefeicao(HOJE, 'cafe', foi('normal'));
  await troca(celular, uma);
  assert.deepEqual([avisou, doDia(uma)[0]], [1, 'Normal']);
});

/** Os dois aparelhos com os ajustes da conta. */
async function comAjustes() {
  const uma = await abre(celular), outra = await abre(tablet);
  for (const [aparelho, aba] of [[celular, uma], [tablet, outra]]) {
    usa(aparelho);
    await aba.troca.busca();
  }
  return [uma, outra];
}

test('a dieta mudada em dois aparelhos se junta por refeição, e na mesma vale a última', async () => {
  const [uma, outra] = await comAjustes();
  usa(celular);
  mudaDieta(uma, { cafe: so('Ovo'), janta: so('Sopa') });
  uma.ligaComida(false);
  await passa(1000);
  usa(tablet);
  mudaDieta(outra, { almoco: so('Arroz'), janta: so('Omelete') });
  outra.ligaComida(true);
  await outra.troca.sobe();
  usa(celular);
  await uma.troca.busca();
  usa(tablet);
  await outra.troca.busca();
  for (const aba of [uma, outra]) assert.deepEqual([nomes(aba), segueDieta(aba.caderno), comidaLigada(aba.caderno)], [['Ovo', 'Arroz', '', 'Omelete'], true, true]);
});

test('duas abas mudam a dieta sem internet, e nenhuma refeição dela se perde', async () => {
  const uma = await abre(celular), outra = await abre(celular);
  mudaDieta(uma, { cafe: so('Ovo') });
  mudaDieta(outra, { almoco: so('Arroz') });
  uma.volta();
  outra.volta();
  for (const aba of [uma, outra]) assert.deepEqual(nomes(aba), ['Ovo', 'Arroz', '', '']);
});

test('os dias de dieta por semana mudados em duas abas sem internet e em outro aparelho: vale a última escolha', async () => {
  const [uma, outra] = await comAjustes(), aba = await abre(celular);
  banco.semInternet = true;
  uma.andaDiasDeDieta(1);
  await passa(1);
  aba.volta();
  aba.andaDiasDeDieta(1);
  uma.volta();
  assert.deepEqual([uma, aba].map(({ caderno }) => diasDeDieta(caderno)), [7, 7]);
  banco.semInternet = false;
  await passa(1);
  usa(tablet);
  outra.andaDiasDeDieta(-1);
  await outra.troca.sobe();
  usa(celular);
  await aba.troca.busca();
  await passa(1000);
  assert.deepEqual([diasDeDieta(aba.caderno), banco.perfis[0].settings.diasDeDieta.valor], [4, 4]);
});

test('parar de seguir não perde a lista, e "Tenho a minha" não desfaz a escolha de outro aparelho', async () => {
  const [uma, outra] = await comAjustes();
  usa(celular);
  mudaDieta(uma, { cafe: so('Ovo') });
  uma.paraDeSeguir();
  assert.deepEqual([segueDieta(uma.caderno), nomes(uma)[0]], [false, 'Ovo']);
  uma.comecaASeguir();
  await uma.troca.sobe();
  usa(tablet);
  outra.vaiMontarDieta();
  await outra.troca.busca();
  assert.deepEqual([segueDieta(outra.caderno), nomes(outra)[0]], [true, 'Ovo']);
});

test('a dieta que não subiu espera no aparelho, sem contar como perda, e sobe na volta sem desfazer a mais nova', async () => {
  const [uma, outra] = await comAjustes();
  banco.semInternet = true;
  usa(celular);
  mudaDieta(uma, { cafe: so('Ovo'), janta: so('Sopa') });
  assert.deepEqual([uma.troca.faltando(), uma.troca.perdeAoSair()], [1, 0]);
  uma.guardaAjustesAteVoltar(ANA.id, uma.troca.ajustesPorSubir());
  celular.removeItem(NOMES.caderno(ANA.id));
  celular.removeItem(NOMES.nuvem(ANA.id));
  uma.fecha();
  banco.semInternet = false;
  await passa(1000);
  usa(tablet);
  mudaDieta(outra, { janta: so('Omelete') });
  await outra.troca.sobe();
  const daBia = await abre(celular, BIA);
  daBia.trazAjustesQueEsperaram();
  assert.deepEqual(nomes(daBia), ['', '', '', '']);
  daBia.fecha();
  const deVolta = await abre(celular);
  deVolta.trazAjustesQueEsperaram();
  assert.deepEqual(nomes(deVolta), ['Ovo', '', '', 'Sopa'], 'já aparece antes de a conta responder');
  await deVolta.troca.busca();
  assert.deepEqual([nomes(deVolta), Object.keys(banco.perfis[0].settings.dieta).sort()], [['Ovo', '', '', 'Omelete'], ['cafe', 'janta']]);
  assert.equal(deVolta.troca.ajustesPorSubir(), null);
  deVolta.guardaAjustesAteVoltar(ANA.id, null);
  assert.equal(celular.dados.has(NOMES.dieta(ANA.id)), false, 'o que já subiu sai do aparelho');
});

test('outro ajuste por subir continua avisando ao sair', async () => {
  const [uma] = await comAjustes();
  banco.semInternet = true;
  usa(celular);
  mudaDieta(uma, { cafe: so('Ovo') });
  uma.mudaAjustes({ theme: 'dark' });
  assert.equal(uma.troca.perdeAoSair(), 1);
});

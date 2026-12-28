// Os hábitos e as marcas entre abas, aparelhos e contas: juntam-se, nada se perde, e o que a pessoa apagou some de todo lugar. A conta é de mentira e mora na memória.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, leObjeto } from '../../app/dados/aparelho.js';
import { foiFeito, habitoDe, habitosDe, habitosLigados } from '../../app/nucleo/habitos.js';
import { abreAba } from '../apoio/abas.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = { id: 'pessoa-1', email: 'ana@teste.app' }, BIA = { id: 'pessoa-2', email: 'bia@teste.app' };
const HOJE = '2026-10-24', ONTEM = '2026-10-23', ANTEONTEM = '2026-10-22', MES_PASSADO = '2026-09-10', INICIO = new Date(2026, 9, 24, 10).getTime();
const LER = { nome: 'Ler', cara: 'ler', dias: [0, 1, 2, 3, 4, 5, 6] };
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
mock.timers.enable({ apis: ['setTimeout', 'Date'], now: INICIO });
let banco, celular, tablet, abertas = [];

const usa = (aparelho) => { globalThis.localStorage = aparelho; };
async function passa(ms = 1000) {
  mock.timers.tick(ms);
  for (let i = 0; i < 40; i++) await new Promise((pronto) => setImmediate(pronto));
}
/** Abre o app num aparelho e já troca com a conta, primeiro os ajustes e depois as marcas. */
async function abre(aparelho, pessoa = ANA) {
  usa(aparelho);
  const aba = await abreAba(pessoa);
  aba.trazAjustesQueEsperaram();
  abertas.push(aba);
  await troca(aparelho, aba, pessoa);
  return aba;
}
async function troca(aparelho, aba, { id } = ANA) {
  usa(aparelho);
  await aba.troca.busca();
  aba.trocaDosCuidados.comeca(id, () => {});
  await passa(1);
}
const lista = ({ caderno }) => habitosDe(caderno, HOJE);
const id = (aba, nome = 'Ler') => lista(aba).find((um) => um.nome === nome).id;
const feito = (aba, dia = HOJE) => foiFeito(aba.caderno, id(aba), dia);
const linhaDe = (dia = HOJE, conta = ANA.id) => banco.tabelas.cuidados.find((linha) => linha.user_id === conta && linha.dia === dia);

/** O mesmo hábito nos dois aparelhos. */
async function comHabito() {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(celular);
  uma.criaHabito(LER);
  await troca(celular, uma);
  await troca(tablet, outra);
  return [uma, outra];
}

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

test('a marca de um aparelho aparece no outro, e desmarcar também', async () => {
  const [uma, outra] = await comHabito();
  usa(celular);
  uma.bebeCopos(HOJE, 2);
  uma.marcaHabito(HOJE, id(uma), true);
  await troca(celular, uma);
  await troca(tablet, outra);
  assert.deepEqual([feito(outra), Object.values(linhaDe().agua)[0]], [true, 2], 'a água da mesma linha continua');
  outra.marcaHabito(HOJE, id(outra), false);
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.equal(feito(uma), false);
});

test('só hoje e ontem mudam', async () => {
  const uma = await abre(celular);
  uma.criaHabito(LER);
  for (const dia of [HOJE, ONTEM, ANTEONTEM, '2026-10-25']) uma.marcaHabito(dia, id(uma), true);
  assert.deepEqual(Object.keys(uma.caderno.marcas).sort(), [ONTEM, HOJE]);
});

test('sem internet e em duas abas, a marca de hoje numa e a de ontem na outra ficam nas duas e sobem', async () => {
  const uma = await abre(celular);
  uma.criaHabito(LER);
  const outra = await abre(celular);
  banco.semInternet = true;
  uma.marcaHabito(HOJE, id(uma), true);
  outra.marcaHabito(ONTEM, id(outra), true);
  uma.criaHabito({ ...LER, nome: 'Meditar' });
  outra.criaHabito({ ...LER, nome: 'Dançar' });
  for (const aba of [uma, outra]) {
    aba.volta();
    aba.recebeCuidados();
    assert.deepEqual([feito(aba, HOJE), feito(aba, ONTEM)], [true, true]);
    assert.deepEqual(lista(aba).map(({ nome }) => nome).sort(), ['Dançar', 'Ler', 'Meditar']);
  }
  banco.semInternet = false;
  await troca(celular, uma);
  assert.deepEqual([HOJE, ONTEM].map((dia) => Object.values(linhaDe(dia).habitos).map((marca) => marca.feito)), [[true], [true]]);
  assert.equal(Object.keys(banco.perfis[0].settings.habitos).length, 3);
});

test('o nome mudado num aparelho e a pausa no outro valem os dois', async () => {
  const [uma, outra] = await comHabito(), antes = habitoDe(uma.caderno, id(uma), HOJE);
  banco.semInternet = true;
  usa(celular);
  uma.mudaHabito(antes.id, { ...antes, nome: 'Ler muito' }, antes);
  usa(tablet);
  outra.pausaHabito(antes.id, true);
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(tablet, outra);
  await troca(celular, uma);
  for (const aba of [uma, outra]) assert.deepEqual(lista(aba).map(({ nome, pausado }) => [nome, pausado]), [['Ler muito', true]]);
});

test('criar um hábito com a chave desligada liga a chave, e com ela ligada não mexe', async () => {
  const uma = await abre(celular);
  uma.criaHabito(LER);
  assert.equal(uma.caderno.settings.habitosLigados, undefined);
  uma.ligaHabitos(false);
  assert.equal(habitosLigados(uma.caderno), false);
  uma.criaHabito({ ...LER, nome: 'Meditar' });
  assert.equal(habitosLigados(uma.caderno), true);
});

test('apagar tira o hábito e todas as marcas da conta e dos dois aparelhos, também dos dias antigos, e não mexe nas dos outros hábitos', async () => {
  const [uma, outra] = await comHabito(), apagado = id(uma);
  usa(celular);
  uma.criaHabito({ ...LER, nome: 'Meditar' });
  const fica = id(uma, 'Meditar');
  for (const qual of [apagado, fica]) uma.marcaHabito(HOJE, qual, true);
  await troca(celular, uma);
  const antiga = { feito: true, quando: 1 };
  banco.tabelas.cuidados.push({ user_id: ANA.id, dia: MES_PASSADO, agua: { x: 3 }, sono: null, comida: { cafe: { como: 'normal' } }, habitos: { [apagado]: antiga, [fica]: antiga }, updated_at: 'antiga' });
  banco.tabelas.cuidados.push({ user_id: BIA.id, dia: MES_PASSADO, agua: {}, sono: null, habitos: { [apagado]: antiga }, updated_at: 'da-bia' });
  await troca(tablet, outra);
  usa(celular);
  uma.apagaHabito(apagado);
  await troca(celular, uma);
  await troca(tablet, outra);
  await troca(tablet, outra);
  assert.deepEqual(Object.keys(linhaDe().habitos), [fica]);
  assert.deepEqual([linhaDe(MES_PASSADO).habitos, linhaDe(MES_PASSADO).agua, linhaDe(MES_PASSADO).comida], [{ [fica]: antiga }, { x: 3 }, { cafe: { como: 'normal' } }]);
  assert.deepEqual(banco.perfis[0].settings.habitos[apagado], { apagado: true }, 'nem o nome fica');
  assert.deepEqual(linhaDe(MES_PASSADO, BIA.id).habitos, { [apagado]: antiga }, 'a linha de outra pessoa ninguém toca');
  for (const [aparelho, aba] of [[celular, uma], [tablet, outra]]) {
    usa(aparelho);
    const marcas = leObjeto(NOMES.habitos(ANA.id));
    assert.deepEqual(lista(aba).map(({ nome }) => nome), ['Meditar']);
    assert.ok(!JSON.stringify(marcas).includes(apagado), 'as marcas saem do aparelho');
    assert.deepEqual(leObjeto(NOMES.caderno(ANA.id)).settings.habitos[apagado], { apagado: true });
    assert.deepEqual(Object.keys(marcas.marcas), [HOJE], 'os dias antigos não ficam no aparelho');
  }
});

test('o hábito apagado não volta por um aparelho que estava sem internet, mesmo com nome novo e marca nova', async () => {
  const [uma, outra] = await comHabito(), apagado = id(uma), antes = habitoDe(outra.caderno, apagado, HOJE);
  usa(celular);
  uma.apagaHabito(apagado);
  await troca(celular, uma);
  banco.semInternet = true;
  await passa(5000);
  usa(tablet);
  outra.mudaHabito(apagado, { ...antes, nome: 'Ler mais' }, antes);
  outra.marcaHabito(HOJE, apagado, true);
  banco.semInternet = false;
  // as marcas sobem antes de o aparelho saber que o hábito foi apagado
  outra.trocaDosCuidados.agenda(0);
  await passa(1);
  assert.deepEqual(Object.keys(linhaDe().habitos), [apagado]);
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.deepEqual([lista(uma), lista(outra), linhaDe().habitos], [[], [], {}]);
  assert.deepEqual(banco.perfis[0].settings.habitos, { [apagado]: { apagado: true } });
});

test('apagado numa aba, some da outra, e a conta inteira se procura uma vez só por abertura do app', async () => {
  const uma = await abre(celular);
  uma.criaHabito(LER);
  const outra = await abre(celular), apagado = id(uma);
  uma.marcaHabito(HOJE, apagado, true);
  uma.apagaHabito(apagado);
  outra.volta();
  outra.recebeCuidados();
  assert.deepEqual([lista(outra), outra.caderno.marcas], [[], { [HOJE]: {} }]);
  assert.equal(uma.faltaProcurarApagados(), true);
  await troca(celular, uma);
  assert.deepEqual([uma.faltaProcurarApagados(), uma.marcasDesde()], [false, '2026-10-18'], 'daí em diante, só esta semana');
});

test('a semana inteira fica no aparelho para a conta, e a passada sai depois de subir', async () => {
  const uma = await abre(celular);
  uma.criaHabito(LER);
  uma.marcaHabito(ONTEM, id(uma), true);
  await troca(celular, uma);
  uma.fecha();
  mock.timers.setTime(INICIO + 864e5); // domingo
  const domingo = await abre(celular);
  assert.deepEqual(Object.keys(domingo.caderno.marcas), []);
  assert.equal(linhaDe(ONTEM).habitos[id(domingo)].feito, true, 'na conta continua');
});

test('quem sai sem internet não perde o hábito nem a marca: a outra conta não vê, e eles sobem na volta', async () => {
  const daAna = await abre(celular);
  banco.semInternet = true;
  daAna.criaHabito(LER);
  daAna.marcaHabito(HOJE, id(daAna), true);
  assert.equal(daAna.troca.perdeAoSair(), 0, 'nada se perde, então o app não assusta');
  daAna.guardaAjustesAteVoltar(ANA.id, daAna.troca.ajustesPorSubir());
  daAna.limpaCuidados();
  for (const nome of [NOMES.caderno, NOMES.nuvem]) celular.removeItem(nome(ANA.id));
  daAna.fecha();
  banco.semInternet = false;
  const daBia = await abre(celular, BIA);
  assert.deepEqual([lista(daBia), daBia.caderno.marcas, linhaDe(HOJE, BIA.id)], [[], {}, undefined]);
  daBia.fecha();
  const deVolta = await abre(celular);
  assert.deepEqual([feito(deVolta), Object.keys(banco.perfis[0].settings.habitos).length, Object.values(linhaDe().habitos)[0].feito], [true, 1, true]);
  deVolta.limpaCuidados();
  assert.equal(celular.dados.has(NOMES.habitos(ANA.id)), false, 'o que já subiu sai do aparelho');
});

test('dois aparelhos gravam a mesma linha ao mesmo tempo, e nenhuma marca se perde', async () => {
  const uma = await abre(celular);
  uma.criaHabito(LER);
  uma.marcaHabito(HOJE, id(uma), true);
  banco.antesDe = async ({ tabela, acao }) => {
    if (tabela !== 'cuidados' || acao !== 'poe') return;
    banco.antesDe = () => {};
    banco.tabelas.cuidados.push({ user_id: ANA.id, dia: HOJE, agua: {}, sono: null, habitos: { outro: { feito: true, quando: 5 } }, updated_at: 'a-do-tablet' });
  };
  await troca(celular, uma);
  await passa(1000);
  assert.deepEqual(Object.keys(linhaDe().habitos).sort(), ['outro', id(uma)].sort());
});

test('sem a tabela no banco, a marca fica no aparelho e os ajustes sobem', async () => {
  banco.semCuidados = true;
  const uma = await abre(celular);
  uma.criaHabito(LER);
  uma.marcaHabito(HOJE, id(uma), true);
  await troca(celular, uma);
  assert.deepEqual([feito(uma), Object.keys(banco.perfis[0].settings.habitos).length], [true, 1]);
});

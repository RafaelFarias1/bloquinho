// A água entre abas, aparelhos e contas: nada se perde e nada conta em dobro. A conta é de mentira e mora na memória.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, leObjeto } from '../../app/dados/aparelho.js';
import { aguaDoDia, aguaLigada, metaDaAgua, temSede } from '../../app/nucleo/agua.js';
import { abreAba } from '../apoio/abas.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = { id: 'pessoa-1', email: 'ana@teste.app' }, BIA = { id: 'pessoa-2', email: 'bia@teste.app' };
const HOJE = '2026-10-24', ONTEM = '2026-10-23', SEMANA_PASSADA = '2026-10-17', MINUTO = 60e3;
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
mock.timers.enable({ apis: ['setTimeout', 'Date'], now: new Date(2026, 9, 24, 10).getTime() });
let banco, celular, tablet, abertas;

const usa = (aparelho) => { globalThis.localStorage = aparelho; };
/** O relógio anda e as trocas acontecem, com o app deste aparelho. */
async function passa(ms = 1000) {
  mock.timers.tick(ms);
  for (let i = 0; i < 20; i++) await new Promise((pronto) => setImmediate(pronto));
}
/** Abre o app num aparelho e já troca com a conta. */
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
const copos = (aba, dia = HOJE) => aguaDoDia(aba.caderno, dia).copos;
const naConta = (dia = HOJE, { id } = ANA) => {
  const linha = banco.tabelas.cuidados.find((uma) => uma.user_id === id && uma.dia === dia);
  return linha ? aguaDoDia({ settings: {}, cuidados: { [dia]: linha } }, dia).copos : null;
};
const guardados = (aparelho, { id } = ANA) => aparelho.dados.get(NOMES.cuidados(id)) ?? null;

beforeEach(() => {
  define('navigator', { onLine: true });
  abertas?.forEach((aba) => aba.fecha());
  abertas = [];
  banco = criaBanco();
  for (const { email } of [ANA, BIA]) banco.criaConta(email, 'segredo');
  globalThis.supabase = criaSupabaseFalso(banco);
  [celular, tablet] = [criaAparelho(), criaAparelho()];
});

test('dois copos no celular e um no tablet, sem internet, viram três nos dois quando conectam', async () => {
  const [uma, outra] = [await abre(celular), await abre(tablet)];
  banco.semInternet = true;
  usa(celular);
  uma.bebeCopos(HOJE, 2);
  usa(tablet);
  outra.bebeCopos(HOJE, 1);
  await passa();
  assert.deepEqual([copos(uma), copos(outra), naConta()], [2, 1, null]);
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.deepEqual([copos(uma), copos(outra), naConta()], [3, 3, 3]);
  usa(tablet);
  outra.devolveCopo(HOJE);
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.deepEqual([copos(uma), copos(outra), naConta()], [2, 2, 2], 'tirar também conta nos dois');
});

test('com o app aberto, o copo do outro aparelho chega sozinho em um minuto', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  outra.bebeCopos(HOJE, 1);
  await troca(tablet, outra);
  outra.fecha();
  usa(celular);
  await passa(MINUTO);
  assert.equal(copos(uma), 1);
});

test('os dois gravam ao mesmo tempo, cada um sem ter visto o outro, e o banco soma', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(celular);
  uma.bebeCopos(HOJE, 2);
  banco.antesDe = async ({ tabela, acao }) => {
    if (tabela !== 'cuidados' || acao !== 'grava') return;
    banco.antesDe = () => {};
    banco.tabelas.cuidados.push({ user_id: ANA.id, dia: HOJE, agua: { tablet: 1 } });
  };
  await troca(celular, uma);
  assert.equal(naConta(), 3);
  await troca(tablet, outra);
  assert.equal(copos(outra), 3);
});

test('em duas abas abertas nenhum copo se perde, também sem internet', async () => {
  const uma = await abre(celular), outra = await abre(celular);
  banco.semInternet = true;
  uma.bebeCopos(HOJE, 1);
  outra.bebeCopos(HOJE, 2);
  uma.bebeCopos(HOJE, 1);
  outra.devolveCopo(HOJE);
  assert.equal(copos(outra), 3);
  assert.equal(uma.recebeCuidados(), true);
  assert.deepEqual([copos(uma), uma.recebeCuidados()], [3, false], 'a segunda vez não muda nada');
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(celular, outra);
  assert.equal(naConta(), 3);
  assert.equal(copos(await abre(celular)), 3, 'e continuam lá ao abrir de novo');
});

test('o copo anotado enquanto outro sobe vai logo em seguida', async () => {
  const uma = await abre(celular);
  uma.bebeCopos(HOJE, 1);
  banco.antesDe = async ({ tabela, acao }) => {
    if (tabela !== 'cuidados' || acao !== 'grava') return;
    banco.antesDe = () => {};
    uma.bebeCopos(HOJE, 1);
  };
  await troca(celular, uma);
  assert.equal(naConta(), 1);
  await passa(1);
  assert.equal(naConta(), 2);
});

test('se o aparelho não deixa guardar, avisa, e o copo sobe assim mesmo', async () => {
  const uma = await abre(celular);
  let avisou = 0;
  uma.quandoCuidar(() => {}, () => { avisou += 1; });
  celular.setItem = () => { throw new Error('QuotaExceededError'); };
  uma.bebeCopos(HOJE, 1);
  assert.equal(avisou, 1);
  await troca(celular, uma);
  assert.deepEqual([copos(uma), naConta()], [1, 1]);
});

test('tirar todos os copos e beber de novo mostra um copo, mesmo com os dois aparelhos tirando o mesmo', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(celular);
  uma.bebeCopos(HOJE, 1);
  await troca(celular, uma);
  await troca(tablet, outra);
  outra.devolveCopo(HOJE);
  usa(celular);
  uma.devolveCopo(HOJE);
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.deepEqual([copos(uma), naConta()], [0, 0]);
  uma.bebeCopos(HOJE, 1);
  await troca(celular, uma);
  await troca(tablet, outra);
  assert.deepEqual([copos(uma), copos(outra), naConta()], [1, 1, 1]);
});

test('o copo bebido depois de tirar não se perde quando o outro aparelho tirou todos', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(celular);
  uma.bebeCopos(HOJE, 2);
  await troca(celular, uma);
  await troca(tablet, outra);
  assert.equal(copos(outra), 2);
  banco.semInternet = true;
  outra.devolveCopo(HOJE);
  outra.devolveCopo(HOJE);
  usa(celular);
  uma.devolveCopo(HOJE);
  uma.bebeCopos(HOJE, 1);
  assert.deepEqual([copos(uma), copos(outra)], [2, 0]);
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.deepEqual([copos(uma), copos(outra), naConta()], [1, 1, 1]);
});

test('sem a tabela na conta a água fica no aparelho, os treinos sobem, e ela sobe quando a tabela chega', async () => {
  banco.semCuidados = true;
  const uma = await abre(celular);
  await uma.troca.busca();
  uma.daNomeAoTreino(uma.criaTreino().id, 'Peito');
  uma.bebeCopos(HOJE, 3);
  await troca(celular, uma);
  await uma.troca.sobe();
  assert.deepEqual(banco.linhas('workouts', ANA.email).map(({ name }) => name), ['Peito']);
  assert.equal(uma.troca.faltando(), 0, 'a água não conta como treino por subir');
  const antes = banco.pedidos.length;
  await passa(10 * MINUTO);
  assert.equal(banco.pedidos.length, antes, 'não fica pedindo sem parar');
  uma.fecha();
  banco.semCuidados = false;
  const nova = await abre(celular);
  assert.deepEqual([copos(nova), naConta()], [3, 3]);
});

test('quem sai com copos por subir deixa eles separados: outra conta não vê, e eles sobem quando a pessoa volta', async () => {
  const daAna = await abre(celular);
  banco.semInternet = true;
  daAna.bebeCopos(HOJE, 2);
  daAna.limpaCuidados();
  daAna.fecha();
  assert.ok(guardados(celular));
  banco.semInternet = false;
  const daBia = await abre(celular, BIA);
  assert.equal(copos(daBia), 0);
  daBia.bebeCopos(HOJE, 1);
  await troca(celular, daBia);
  daBia.limpaCuidados();
  daBia.fecha();
  assert.equal(guardados(celular, BIA), null, 'o que já subiu sai do aparelho');
  assert.deepEqual([naConta(), naConta(HOJE, BIA)], [null, 1]);
  const deVolta = await abre(celular);
  assert.deepEqual([copos(deVolta), naConta(), naConta(HOJE, BIA)], [2, 2, 1]);
});

test('entrar de novo e beber sem internet soma com o que já estava na conta', async () => {
  const antes = await abre(celular);
  antes.bebeCopos(HOJE, 2);
  await troca(celular, antes);
  antes.limpaCuidados();
  antes.fecha();
  banco.semInternet = true;
  const depois = await abre(celular);
  depois.bebeCopos(HOJE, 1);
  banco.semInternet = false;
  await troca(celular, depois);
  assert.deepEqual([copos(depois), naConta()], [3, 3]);
});

test('os dias velhos sobem e continuam no aparelho, para o Calendário abrir sem internet', async () => {
  const uma = await abre(celular);
  banco.semInternet = true;
  uma.bebeCopos(SEMANA_PASSADA, 5);
  uma.bebeCopos(ONTEM, 4);
  uma.fecha();
  let nova = await abre(celular);
  assert.deepEqual(Object.keys(nova.caderno.cuidados).sort(), [SEMANA_PASSADA, ONTEM]);
  banco.semInternet = false;
  await troca(celular, nova);
  nova.fecha();
  nova = await abre(celular);
  assert.deepEqual([naConta(SEMANA_PASSADA), naConta(ONTEM)], [5, 4]);
  assert.deepEqual(Object.keys(nova.caderno.cuidados).sort(), [SEMANA_PASSADA, ONTEM]);
  assert.deepEqual(Object.keys(leObjeto(NOMES.cuidados(ANA.id)).dias).sort(), [SEMANA_PASSADA, ONTEM]);
});

test('os últimos 7 dias ficam no aparelho e vêm da conta, para o Kilo saber se a pessoa ainda anota a água', async () => {
  const HA_6_DIAS = '2026-10-18', uma = await abre(celular);
  uma.bebeCopos(HA_6_DIAS, 3);
  await troca(celular, uma);
  uma.fecha();
  assert.equal(copos(await abre(celular), HA_6_DIAS), 3);
  assert.deepEqual([copos(await abre(tablet), HA_6_DIAS), temSede(abertas.at(-1).caderno, new Date(2026, 9, 24, 12).getTime())], [3, true]);
});

test('a chave e a meta sobem para a conta, e entre dois aparelhos vale a última mudança, mesmo que suba antes', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  for (const [aparelho, aba] of [[celular, uma], [tablet, outra]]) {
    usa(aparelho);
    await aba.troca.busca();
  }
  banco.semInternet = true;
  usa(celular);
  uma.andaMetaDaAgua(1);
  uma.ligaAgua(false);
  await passa(5000);
  banco.semInternet = false;
  usa(tablet);
  outra.andaMetaDaAgua(-1);
  outra.ligaAgua(false);
  await passa(1000);
  outra.ligaAgua(true);
  await outra.troca.sobe();
  usa(celular);
  await uma.troca.busca();
  usa(tablet);
  await outra.troca.busca();
  for (const aba of [uma, outra]) assert.deepEqual([metaDaAgua(aba.caderno, HOJE), metaDaAgua(aba.caderno, ONTEM), aguaLigada(aba.caderno)], [7, 8, true]);
});

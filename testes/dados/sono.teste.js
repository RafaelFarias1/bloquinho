// O sono entre abas, aparelhos e contas: nenhuma noite se perde nem se repete. A conta é de mentira e mora na memória.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES } from '../../app/dados/aparelho.js';
import { horaDeAcordar, metaDoSono, sonoLigado } from '../../app/nucleo/hora-de-dormir.js';
import { listaDoSono, sonoDoDia, sonosAbertos } from '../../app/nucleo/sono.js';
import { abreAba } from '../apoio/abas.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = { id: 'pessoa-1', email: 'ana@teste.app' }, BIA = { id: 'pessoa-2', email: 'bia@teste.app' };
const HOJE = '2026-10-24', ONTEM = '2026-10-23', MINUTO = 60e3, INICIO = new Date(2026, 9, 24, 10).getTime();
const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime(), NOITE = { deitou: as(-1), acordou: as(7) };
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
const noites = ({ caderno }) => listaDoSono(caderno, Date.now()).flatMap(({ sonos }) => sonos);
const abertos = ({ caderno }) => sonosAbertos(caderno, Date.now()).map(({ id }) => id);
const linhasDe = ({ id } = ANA) => banco.tabelas.cuidados.filter((linha) => linha.user_id === id);
const naConta = (pessoa) => Object.assign({}, ...linhasDe(pessoa).map(({ sono }) => sono));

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

test('a noite marcada no celular aparece no tablet, e o "Acordei!" de lá fecha a dos dois', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(celular);
  uma.vaiDormir(as(12));
  await troca(celular, uma);
  await troca(tablet, outra);
  assert.equal(abertos(outra).length, 1);
  await passa(30 * MINUTO);
  usa(tablet);
  outra.acorda(abertos(outra), Date.now());
  await troca(tablet, outra);
  await troca(celular, uma);
  assert.deepEqual([abertos(uma).length, noites(uma).length, sonoDoDia(uma.caderno, HOJE).minutos], [0, 1, 30]);
});

test('"Acordei!" nos dois sem internet continua uma noite só, com a última resposta', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(celular);
  uma.vaiDormir(as(12));
  await troca(celular, uma);
  await troca(tablet, outra);
  const ids = abertos(outra);
  banco.semInternet = true;
  await passa(10 * MINUTO);
  usa(tablet);
  outra.acorda(ids, Date.now());
  outra.respondeComoAcordou(ids, 'novo');
  await passa(MINUTO);
  usa(celular);
  uma.acorda(ids, Date.now());
  uma.respondeComoAcordou(ids, 'moido');
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(tablet, outra);
  await troca(celular, uma);
  for (const aba of [uma, outra]) assert.deepEqual(noites(aba).map(({ acordou, como }) => [acordou, como]), [[as(10, 11), 'moido']]);
});

test('dois aparelhos gravam o mesmo dia ao mesmo tempo, e nenhuma noite se perde', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  usa(tablet);
  outra.anotaSono({ deitou: as(1), acordou: as(2) }, null);
  usa(celular);
  uma.anotaSono({ deitou: as(3), acordou: as(4) }, null);
  const [doTablet] = outra.sonoPorSubir();
  banco.antesDe = async ({ tabela, acao }) => {
    if (tabela !== 'cuidados' || acao !== 'poe') return;
    banco.antesDe = () => {};
    banco.tabelas.cuidados.push({ user_id: ANA.id, dia: HOJE, agua: { t: 2 }, sono: doTablet.sono, updated_at: 'a-do-tablet' }); // entrou entre o olhar e o gravar
  };
  await troca(celular, uma);
  assert.equal(Object.keys(naConta()).length, 1, 'não passou por cima');
  await passa(1000);
  assert.equal(Object.keys(naConta()).length, 2);
  uma.anotaSono({ deitou: as(5), acordou: as(6) }, null);
  banco.antesDe = async ({ tabela, acao }) => {
    if (tabela !== 'cuidados' || acao !== 'muda') return;
    banco.antesDe = () => {};
    const [linha] = linhasDe();
    Object.assign(linha, { sono: { ...linha.sono, terceiro: { deitou: as(8), acordou: as(9), quando: 1, como: null, respondeu: 0, meta: 420 } }, updated_at: 'outra-hora' });
  };
  await troca(celular, uma);
  await passa(1000);
  assert.equal(Object.keys(naConta()).length, 4);
  assert.equal(noites(uma).length, 4);
  assert.deepEqual(linhasDe().map(({ agua }) => agua), [{ t: 2 }], 'a água da mesma linha continua');
});

test('em duas abas, "Vou dormir" nas duas é uma noite só, e a segunda aba também acorda a mesma', async () => {
  const uma = await abre(celular), outra = await abre(celular);
  banco.semInternet = true;
  uma.vaiDormir(as(12));
  outra.vaiDormir(as(12));
  const ids = abertos(outra);
  assert.deepEqual([ids.length, ids], [1, abertos(uma)]);
  await passa(5 * MINUTO);
  uma.acorda(ids, Date.now());
  await passa(MINUTO);
  outra.acorda(ids, Date.now());
  outra.anotaSono(NOITE, 'normal');
  assert.equal(uma.recebeCuidados(), true);
  assert.deepEqual(noites(uma).map(({ acordou }) => acordou), [as(10, 6), as(7)]);
  banco.semInternet = false;
  await troca(celular, uma);
  assert.equal(noites(await abre(tablet)).length, 2);
});

test('corrigida em dois aparelhos vale a última, e corrigida em um e apagada em outro fica apagada', async () => {
  const uma = await abre(celular);
  uma.anotaSono(NOITE, null);
  uma.anotaSono({ deitou: as(8), acordou: as(9) }, null);
  await troca(celular, uma);
  const outra = await abre(tablet), [cochilo, noite] = noites(outra).map(({ id }) => id);
  banco.semInternet = true;
  usa(celular);
  uma.corrigeSono(noite, { deitou: as(-1), acordou: as(6) }, null);
  uma.corrigeSono(cochilo, { deitou: as(8), acordou: as(8, 30) }, 'novo');
  await passa(MINUTO);
  usa(tablet);
  outra.corrigeSono(noite, { deitou: as(-1), acordou: as(6, 30) }, null);
  outra.apagaSonos([cochilo]);
  banco.semInternet = false;
  await troca(tablet, outra);
  await troca(celular, uma);
  await troca(tablet, outra);
  for (const aba of [uma, outra]) assert.deepEqual(noites(aba).map(({ id, acordou }) => [id, acordou]), [[noite, as(6, 30)]]);
  assert.deepEqual(naConta()[cochilo], { apagado: true }, 'as horas saem também da conta');
});

test('dizer como acordou em um aparelho não desfaz a hora corrigida em outro', async () => {
  const uma = await abre(celular);
  uma.anotaSono(NOITE, null);
  await troca(celular, uma);
  const outra = await abre(tablet), [{ id }] = noites(outra);
  banco.semInternet = true;
  usa(celular);
  uma.corrigeSono(id, { deitou: as(-1), acordou: as(6) }, null);
  await passa(MINUTO);
  usa(tablet);
  outra.corrigeSono(id, NOITE, 'novo');
  banco.semInternet = false;
  await troca(celular, uma);
  await troca(tablet, outra);
  assert.deepEqual(noites(outra).map(({ acordou, como }) => [acordou, como]), [[as(6), 'novo']]);
});

test('sem a tabela no banco o sono fica no aparelho, e sobe quando ela chega', async () => {
  banco.semCuidados = true;
  const uma = await abre(celular);
  uma.anotaSono(NOITE, null);
  await troca(celular, uma);
  await passa(10 * MINUTO);
  uma.fecha();
  banco.semCuidados = false;
  const nova = await abre(celular);
  assert.deepEqual([noites(nova).length, linhasDe().map(({ dia }) => dia)], [1, [ONTEM]]);
});

test('quem sai com um sono por subir deixa ele separado: outra conta não vê, e ele sobe na volta', async () => {
  const daAna = await abre(celular);
  banco.semInternet = true;
  daAna.anotaSono(NOITE, null);
  daAna.limpaCuidados();
  daAna.fecha();
  banco.semInternet = false;
  const daBia = await abre(celular, BIA);
  assert.deepEqual([noites(daBia).length, naConta(BIA)], [0, {}]);
  daBia.fecha();
  const deVolta = await abre(celular);
  assert.deepEqual([noites(deVolta).length, Object.keys(naConta()).length], [1, 1]);
  deVolta.limpaCuidados();
  assert.equal(celular.dados.has(NOMES.sono(ANA.id)), false, 'o que já subiu sai do aparelho');
});

test('o que é mais velho que a lista sobe e continua no aparelho, para o Calendário abrir sem internet', async () => {
  const uma = await abre(celular), velha = { deitou: as(-1 - 20 * 24), acordou: as(7 - 20 * 24) };
  banco.semInternet = true;
  uma.anotaSono(velha, null);
  uma.fecha();
  const nova = await abre(celular);
  assert.equal(Object.keys(nova.caderno.sonos).length, 1);
  banco.semInternet = false;
  await troca(celular, nova);
  nova.fecha();
  assert.equal(Object.keys(naConta()).length, 1);
  banco.semInternet = true;
  assert.equal(Object.keys((await abre(celular)).caderno.sonos).length, 1);
});

test('se o aparelho não deixa guardar, avisa, e o sono sobe assim mesmo', async () => {
  const uma = await abre(celular);
  let avisou = 0;
  uma.quandoCuidar(() => {}, () => { avisou += 1; });
  celular.setItem = () => { throw new Error('QuotaExceededError'); };
  uma.anotaSono(NOITE, null);
  assert.equal(avisou, 1);
  await troca(celular, uma);
  assert.deepEqual([noites(uma).length, Object.keys(naConta()).length], [1, 1]);
});

test('a hora, a meta e a chave valem em todos os aparelhos, e vale a última mudança', async () => {
  const uma = await abre(celular), outra = await abre(tablet);
  for (const [aparelho, aba] of [[celular, uma], [tablet, outra]]) {
    usa(aparelho);
    await aba.troca.busca();
  }
  usa(celular);
  uma.andaHoraDeAcordar(1);
  uma.andaMetaDoSono(1);
  uma.ligaSono(false);
  await passa(5000);
  usa(tablet);
  outra.andaHoraDeAcordar(-1);
  outra.andaMetaDoSono(-1);
  outra.ligaSono(true);
  await outra.troca.sobe();
  usa(celular);
  await uma.troca.busca();
  for (const { caderno } of [uma, outra]) assert.deepEqual([horaDeAcordar(caderno), metaDoSono(caderno, HOJE), metaDoSono(caderno, ONTEM), sonoLigado(caderno)], [405, 390, 420, true]);
});

test('o que outra aba guardou antes de a conta responder continua faltando mostrar', async () => {
  const uma = await abre(celular), outra = await abre(celular);
  let avisou = 0;
  uma.recebeCuidados();
  uma.trocaDosCuidados.comeca(ANA.id, () => { avisou += 1; });
  outra.trocaDosCuidados.para();
  outra.bebeCopos(HOJE, 1);
  await passa(1);
  assert.equal(avisou > 0, true, 'a troca viu o copo da outra aba e pediu para desenhar');
  assert.equal(uma.recebeCuidados(), true);
});

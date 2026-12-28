// O aparelho tem a água, a comida, o sono e as marcas desde o primeiro dia anotado, também um aparelho novo. A conta é de mentira e mora na memória.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, leObjeto } from '../../app/dados/aparelho.js';
import { aguaDoDia } from '../../app/nucleo/agua.js';
import { abreAba } from '../apoio/abas.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = { id: 'pessoa-1', email: 'ana@teste.app' }, HOJE = '2026-10-24', ANTIGO = '2025-01-10', INICIO = new Date(2026, 9, 24, 10).getTime(), MINUTO = 60e3, DIA = 864e5;
const DESDE_SEMPRE = '0001-01-01', refeicao = { como: 'normal', prato: [], quando: 1 };
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
mock.timers.enable({ apis: ['setTimeout', 'Date'], now: INICIO });
let banco, celular, abertas = [], avisos;

async function passa(ms = 1) {
  mock.timers.tick(ms);
  for (let i = 0; i < 60; i++) await new Promise((pronto) => setImmediate(pronto));
}
async function abre(aparelho) {
  globalThis.localStorage = aparelho;
  const aba = await abreAba(ANA);
  aba.trocaDosCuidados.comeca(ANA.id, () => { avisos += 1; });
  abertas.push(aba);
  await passa();
  return aba;
}
const linha = (dia, mudancas = {}) => ({
  user_id: ANA.id, dia, agua: { tablet: 8 }, comida: { cafe: refeicao }, habitos: { ler: { feito: true, quando: 1 } }, updated_at: dia,
  sono: { [`n-${dia}`]: { deitou: 1736470800000, acordou: 1736499600000, meta: 420, quando: 1, como: null, respondeu: 0 } }, ...mudancas,
});
const temODia = ({ caderno }, dia) => [aguaDoDia(caderno, dia).copos, caderno.comidas[dia]?.cafe?.como, caderno.sonos[`n-${dia}`]?.dia, caderno.marcas[dia]?.ler?.feito];
const INTEIRO = [8, 'normal', ANTIGO, true];

beforeEach(() => {
  mock.timers.setTime(INICIO);
  define('navigator', { onLine: true });
  abertas.forEach((aba) => aba.fecha());
  [abertas, avisos, banco, celular] = [[], 0, criaBanco(), criaAparelho()];
  banco.criaConta(ANA.email, 'segredo');
  globalThis.supabase = criaSupabaseFalso(banco);
});

test('um aparelho novo recebe tudo desde o primeiro dia, e depois abre com tudo sem internet', async () => {
  banco.tabelas.cuidados.push(linha(ANTIGO), linha(HOJE));
  const uma = await abre(celular);
  assert.deepEqual([temODia(uma, ANTIGO), uma.caderno.veioTudo, avisos > 0], [INTEIRO, true, true]);
  uma.fecha();
  banco.semInternet = true;
  const nova = await abre(celular);
  assert.deepEqual([temODia(nova, ANTIGO), nova.caderno.veioTudo], [INTEIRO, true]);
});

test('sem internet ou com a conta no meio do caminho, o app sabe que ainda não tem tudo', async () => {
  banco.tabelas.cuidados.push(linha(ANTIGO));
  banco.semInternet = true;
  const uma = await abre(celular);
  assert.equal(uma.caderno.veioTudo, false);
  let pedidos = 0;
  banco.semInternet = false;
  banco.antesDe = ({ tabela }) => { if (tabela === 'cuidados') banco.semInternet = ++pedidos > 2; };
  await passa(30e3);
  assert.deepEqual([temODia(uma, ANTIGO)[0], uma.caderno.veioTudo], [8, false], 'a água chegou e a comida não');
  banco.antesDe = () => {};
  banco.semInternet = false;
  await passa(30e3);
  assert.deepEqual([temODia(uma, ANTIGO), uma.caderno.veioTudo], [INTEIRO, true]);
});

test('cada abertura busca a conta inteira uma vez, e depois só os últimos dias', async () => {
  const uma = await abre(celular), desde = () => [uma.aguaDesde(), uma.sonoDesde(), uma.comidaDesde(), uma.marcasDesde()];
  assert.deepEqual(desde(), ['2026-10-18', '2026-10-17', '2026-10-18', '2026-10-18']);
  const outra = await abreAba(ANA);
  abertas.push(outra);
  assert.deepEqual([outra.aguaDesde(), outra.sonoDesde(), outra.comidaDesde(), outra.marcasDesde()], Array(4).fill(DESDE_SEMPRE));
});

test('depois de muitos dias aberto sem internet, nenhum dia do meio fica faltando', async () => {
  const uma = await abre(celular), NO_MEIO = '2026-10-27';
  banco.semInternet = true;
  await passa(MINUTO);
  mock.timers.setTime(INICIO + 20 * DIA);
  banco.tabelas.cuidados.push(linha(NO_MEIO));
  banco.semInternet = false;
  uma.trocaDosCuidados.agenda(0);
  await passa();
  assert.deepEqual(temODia(uma, NO_MEIO), [8, 'normal', NO_MEIO, true]);
});

test('a outra aba também fica sabendo que chegou tudo', async () => {
  globalThis.localStorage = celular;
  const parada = await abreAba(ANA);
  abertas.push(parada);
  await abre(celular);
  assert.equal(parada.caderno.veioTudo, false);
  assert.equal(parada.recebeCuidados(), true);
  assert.equal(parada.caderno.veioTudo, true);
});

test('quem sai só deixa no aparelho o que não subiu', async () => {
  banco.tabelas.cuidados.push(linha(ANTIGO));
  const uma = await abre(celular);
  banco.semInternet = true;
  uma.bebeCopos(HOJE, 1);
  uma.anotaRefeicao(HOJE, 'janta', refeicao);
  uma.anotaSono({ deitou: INICIO - 7200e3, acordou: INICIO }, null);
  uma.limpaCuidados();
  const dias = (nome, campo) => Object.keys(leObjeto(nome(ANA.id))[campo]);
  assert.deepEqual([dias(NOMES.cuidados, 'dias'), dias(NOMES.comida, 'comidas'), dias(NOMES.sono, 'sonos').length, celular.dados.has(NOMES.habitos(ANA.id))], [[HOJE], [HOJE], 1, false]);
  uma.fecha();
  banco.semInternet = false;
  const deVolta = await abre(celular);
  assert.deepEqual([temODia(deVolta, ANTIGO), aguaDoDia(deVolta.caderno, HOJE).copos, deVolta.caderno.comidas[HOJE].janta.como], [INTEIRO, 1, 'normal']);
});

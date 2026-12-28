import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anotaPorCima, anotada, boasDoDia, comidaDoDia, comidaEncheu, comidaLigada, daParaMudar, falaDaComida, juntaComidas, juntaRefeicao, quantoComeu, queFaltam, resumoDaRefeicao, semResposta } from '../../app/nucleo/comida.js';

const HOJE = '2026-10-24', AGORA = new Date(2026, 9, 24, 19).getTime();
const livre = (como, prato = [], quando = 1) => ({ quando, como, prato });
const lista = (...marcas) => marcas.map((comi, i) => ({ nome: `a${i}`, quanto: '', comi }));
const dia = (refeicoes) => ({ settings: {}, comidas: { [HOJE]: refeicoes } });

test('a Comida começa ligada, e só sai quando a pessoa desliga', () => {
  assert.deepEqual([{}, { comidaLigada: { valor: false, quando: 1 } }, { comidaLigada: { valor: true, quando: 1 } }].map((settings) => comidaLigada({ settings })), [true, false, true]);
});

test('o dia conta as anotadas com qualquer resposta, e a que ficou sem anotar não conta', () => {
  const caderno = dia({ cafe: livre('nada'), janta: livre('besteira'), almoco: { quando: 2, apagada: true } });
  assert.deepEqual(comidaDoDia(caderno, HOJE), { anotadas: 2, total: 4, parte: 0.5 });
  assert.deepEqual(queFaltam(caderno, HOJE).map(({ id }) => id), ['almoco', 'lanche']);
  assert.equal(anotada(caderno, HOJE, 'almoco'), null);
  assert.deepEqual(comidaDoDia({ settings: {} }, HOJE).anotadas, 0, 'sem nenhuma refeição guardada');
});

test('a parte da comida enche com 3 boas: Caprichei, Normal ou a lista toda da dieta, mesmo com outra coisa além dela', () => {
  const comDieta = (marcas, outra = '', noLugar = false) => ({ quando: 1, lista: lista(...marcas), outra, noLugar }), encheu = (refeicoes) => [boasDoDia(dia(refeicoes), HOJE), comidaEncheu(dia(refeicoes), HOJE)];
  assert.deepEqual(encheu({ cafe: livre('caprichei'), almoco: livre('normal') }), [2, false]);
  assert.deepEqual(encheu({ cafe: livre('caprichei'), almoco: livre('normal'), lanche: livre('besteira'), janta: livre('normal') }), [3, true]);
  assert.deepEqual(encheu({ cafe: livre('nada'), almoco: livre('besteira'), lanche: { quando: 2, apagada: true } }), [0, false]);
  assert.deepEqual(encheu({ cafe: comDieta([true, true]), almoco: comDieta([true, true], 'Pudim'), lanche: livre('normal') }), [3, true]);
  assert.deepEqual(encheu({ cafe: comDieta([true, false]), almoco: comDieta([false, false], 'Pizza', true), lanche: comDieta([true]) }), [1, false]);
});

test('só hoje e ontem mudam', () => {
  assert.deepEqual([HOJE, '2026-10-23', '2026-10-22', '2026-10-25'].map((qual) => daParaMudar(qual, AGORA)), [true, true, false, false]);
});

test('a mesma refeição mudada em dois lugares fica com a última, e as outras não se mexem', () => {
  const daqui = { [HOJE]: { cafe: livre('normal', [], 5), almoco: livre('caprichei', [], 1) } };
  const deLa = { [HOJE]: { cafe: livre('besteira', [], 3), almoco: { quando: 2, apagada: true }, janta: livre('nada', [], 1) }, '2026-10-23': { cafe: livre('normal') } };
  const juntas = juntaComidas(daqui, deLa);
  assert.deepEqual(juntas[HOJE], { cafe: daqui[HOJE].cafe, almoco: { quando: 2, apagada: true }, janta: livre('nada', [], 1) });
  assert.deepEqual(juntaComidas(deLa, daqui), juntas, 'a ordem não importa');
  assert.deepEqual(juntaComidas(juntas, deLa), juntas, 'juntar de novo não muda nada');
  assert.deepEqual(juntaComidas({}, { [HOJE]: null }), { [HOJE]: {} }, 'a linha da conta ainda sem comida');
});

test('no mesmo instante, os dois aparelhos escolhem a mesma', () => {
  const uma = livre('normal'), outra = { como: 'besteira', prato: [], quando: 1 };
  assert.deepEqual(juntaRefeicao(uma, outra), juntaRefeicao(outra, uma));
});

test('trocar ou apagar vale mesmo com o relógio atrasado, e a resposta antiga não fica guardada', () => {
  const antes = livre('besteira', ['doce'], 500);
  assert.deepEqual(anotaPorCima(antes, { como: 'normal', prato: [] }, 100), { como: 'normal', prato: [], quando: 501 });
  assert.deepEqual(semResposta(antes, 900), { apagada: true, quando: 900 });
});

test('o resumo diz o que foi, sem nota', () => {
  assert.deepEqual([lista(true, true), lista(true, false), lista(false, false)].map(quantoComeu), ['Comi tudo', 'Comi 1 de 2', 'Não comi']);
  assert.equal(resumoDaRefeicao(livre('caprichei')), 'Caprichei');
  assert.equal(resumoDaRefeicao({ lista: lista(false, false), outra: 'Pizza', noLugar: true }), 'Pizza');
  assert.equal(resumoDaRefeicao({ lista: lista(true, false), outra: 'Pizza', noLugar: false }), 'Comi 1 de 2, mais Pizza');
});

test('com proteína o Kilo fica feliz. Em besteira, doce, "Não comi" e fora da dieta a fala é leve', () => {
  const fala = (refeicao, ehOntem = false) => falaDaComida(dia({ cafe: refeicao }), HOJE, 'cafe', ehOntem);
  for (const como of ['caprichei', 'normal']) assert.equal(fala(livre(como, ['proteina', 'salada'])), 'Teve proteína! Barriga feliz.');
  assert.equal(fala(livre('besteira', ['proteina'])), 'Acontece! Tá anotado.');
  for (const refeicao of [livre('caprichei', ['proteina', 'doce']), livre('nada'), livre('normal', ['doce']), { quando: 1, lista: lista(true), outra: '', noLugar: false }]) {
    assert.equal(fala(refeicao), 'Anotado! Falta o almoço.');
    assert.equal(fala(refeicao, true), 'Anotado!');
  }
  assert.equal(fala({ quando: 1, lista: lista(false), outra: 'Pizza', noLugar: true }), 'Acontece! Tá anotado.');
});

test('sem ter acabado de anotar, o Kilo só diz o que falta', () => {
  const tudo = dia(Object.fromEntries(['cafe', 'almoco', 'lanche', 'janta'].map((id) => [id, livre('nada')])));
  assert.equal(falaDaComida(dia({ cafe: livre('normal', ['proteina']) }), HOJE, null, false), 'Falta o almoço.');
  assert.equal(falaDaComida(tudo, HOJE, null, false), 'As 4 estão aqui.');
  assert.equal(falaDaComida(tudo, HOJE, 'janta', false), 'Anotado! As 4 estão aqui.');
  assert.equal(falaDaComida(dia({}), HOJE, null, true), 'Esqueceu alguma refeição?');
});

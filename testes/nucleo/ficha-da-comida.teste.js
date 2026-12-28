import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faltaNaFicha, fichaDaRefeicao, marcaDaLista, marcaNoPrato, respostaDaFicha, tiraOutra } from '../../app/nucleo/ficha-da-comida.js';

const HOJE = '2026-10-24', arroz = { nome: 'Arroz', quanto: '4 colheres' }, feijao = { nome: 'Feijão', quanto: '' };
const caderno = ({ segue = true, comidas = {} } = {}) => ({ settings: { segueDieta: { valor: segue, quando: 1 }, dieta: { almoco: { alimentos: [arroz, feijao], quando: 1 } } }, comidas: { [HOJE]: comidas } });
const daLista = fichaDaRefeicao(caderno(), HOJE, 'almoco');

test('sem dieta, ou com ela vazia nesta refeição, abre sem nada marcado', () => {
  for (const ficha of [fichaDaRefeicao(caderno({ segue: false }), HOJE, 'almoco'), fichaDaRefeicao(caderno(), HOJE, 'cafe')]) assert.deepEqual(ficha, { como: null, prato: [] });
});

test('com dieta, abre com a lista toda marcada', () => {
  assert.deepEqual(daLista, { lista: [{ ...arroz, comi: true }, { ...feijao, comi: true }], outra: '', noLugar: false });
});

test('a já anotada abre com a resposta dela, e não com a dieta de agora', () => {
  const antiga = { quando: 7, lista: [{ nome: 'Sopa', quanto: '', comi: false }], outra: '', noLugar: false }, { quando, ...resposta } = antiga;
  for (const segue of [true, false]) assert.deepEqual(fichaDaRefeicao(caderno({ segue, comidas: { almoco: antiga } }), HOJE, 'almoco'), resposta);
  assert.deepEqual(fichaDaRefeicao(caderno({ comidas: { almoco: { quando: 7, como: 'normal', prato: [] } } }), HOJE, 'almoco'), { como: 'normal', prato: [] });
  assert.deepEqual(fichaDaRefeicao(caderno({ comidas: { almoco: { quando: 7, apagada: true } } }), HOJE, 'almoco'), daLista);
});

test('dizer como foi é obrigatório. O prato não, e a lista já vem respondida', () => {
  assert.equal(faltaNaFicha({ como: null, prato: ['fruta'] }), 'Escolhe como foi.');
  assert.deepEqual([faltaNaFicha({ como: 'nada', prato: [] }), faltaNaFicha(daLista)], [null, null]);
});

test('quem não comeu não tem prato', () => {
  const ficha = marcaNoPrato(marcaNoPrato(marcaNoPrato({ como: 'normal', prato: [] }, 'fruta'), 'doce'), 'fruta');
  assert.deepEqual(respostaDaFicha(ficha), { como: 'normal', prato: ['doce'] });
  assert.deepEqual(respostaDaFicha({ ...ficha, como: 'nada' }), { como: 'nada', prato: [] });
});

test('além dele ficam os marcados e a outra coisa. No lugar dele, só a outra coisa', () => {
  const ficha = marcaDaLista(daLista, 1), marcados = (resposta) => resposta.lista.map(({ comi }) => comi);
  const alem = respostaDaFicha({ ...ficha, outra: 'Pizza', noLugar: false }), noLugar = respostaDaFicha({ ...ficha, outra: 'Pizza', noLugar: true });
  assert.deepEqual([marcados(alem), alem.outra], [[true, false], 'Pizza']);
  assert.deepEqual([marcados(noLugar), noLugar.outra], [[false, false], 'Pizza']);
  assert.equal(marcaDaLista(noLugar, 0).noLugar, false, 'marcar um alimento passa para além dele');
  assert.deepEqual(tiraOutra(alem), { ...alem, outra: '' });
  assert.deepEqual(marcados(daLista), [true, true], 'a ficha de antes não muda');
});

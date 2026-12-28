import assert from 'node:assert/strict';
import { test } from 'node:test';
import { refeicaoDaFome } from '../../app/nucleo/fome.js';
import { caderno } from '../apoio/caderno.js';

const HOJE = '2026-10-24', ONTEM = '2026-10-23', as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();
const foi = (como) => ({ quando: 1, como, prato: [] }), DE_ONTEM = { [ONTEM]: { cafe: foi('normal') } };
/** comidas de hoje: { cafe: 'normal' }. Quem está nestes testes anotou algo ontem. */
const comHoje = (doDia, mudancas = {}) => caderno({ comidas: { ...DE_ONTEM, [HOJE]: Object.fromEntries(Object.entries(doDia).map(([id, como]) => [id, typeof como === 'string' ? foi(como) : como])) }, ...mudancas });
const fome = (doDia, hora, minuto) => refeicaoDaFome(comHoje(doDia), as(hora, minuto))?.id ?? null;

test('a primeira refeição espera até as 11, a segunda até as 15, a terceira até as 18 e a quarta até as 22', () => {
  assert.deepEqual([[0], [10, 59], [11], [14, 59], [15], [17, 59], [18], [21, 59], [22], [23, 59]].map((hora) => fome({}, ...hora)),
    [null, null, 'almoco', 'almoco', 'lanche', 'lanche', 'janta', 'janta', 'janta', 'janta'], 'o cartão é o da refeição desta hora');
  assert.deepEqual([[14, 59], [15]].map((hora) => fome({ cafe: 'normal' }, ...hora)), [null, 'lanche']);
  assert.deepEqual([[17, 59], [18]].map((hora) => fome({ almoco: 'normal' }, ...hora)), [null, 'janta'], 'o café em branco não conta mais');
  assert.deepEqual([[21, 59], [22]].map((hora) => fome({ lanche: 'normal' }, ...hora)), [null, 'janta']);
});

test('caprichei, normal, besteira e a dieta matam a fome, também numa refeição mais nova', () => {
  for (const como of ['caprichei', 'normal', 'besteira']) assert.deepEqual([fome({ almoco: como }, 16), fome({ lanche: como }, 16), fome({ cafe: como }, 16)], [null, null, 'lanche'], como);
  const dieta = (comi, outra = '') => ({ quando: 1, lista: [{ nome: 'Arroz', quanto: '', comi }], outra, noLugar: Boolean(outra) });
  assert.deepEqual([dieta(true), dieta(false, 'Pizza'), dieta(false)].map((almoco) => fome({ almoco }, 16)), [null, null, 'lanche'], 'da lista sem nada marcado ela não comeu');
  assert.equal(fome({ almoco: { quando: 2, apagada: true } }, 16), 'lanche', 'a que ficou sem anotar não conta');
});

test('"Não comi" deixa com fome até ela comer a refeição seguinte, e o cartão pula a que ela já respondeu', () => {
  assert.equal(fome({ cafe: 'nada' }, 10), null, 'antes das 11 ninguém cobra');
  assert.deepEqual([fome({ cafe: 'nada' }, 12), fome({ cafe: 'nada', almoco: 'nada' }, 12), fome({ cafe: 'nada', almoco: 'normal' }, 12)], ['almoco', 'lanche', null]);
  assert.deepEqual([fome({ almoco: 'nada', lanche: 'nada' }, 16), fome({ lanche: 'nada' }, 19), fome({ lanche: 'nada', janta: 'besteira' }, 19)], ['janta', 'janta', null]);
});

test('na janta não tem refeição seguinte: com "Não comi", a fome passa até o dia seguinte', () => {
  assert.deepEqual([fome({ janta: 'nada' }, 19), fome({ lanche: 'nada', janta: 'nada' }, 23)], [null, null]);
  const amanha = new Date(2026, 9, 25, 12).getTime();
  assert.equal(refeicaoDaFome(comHoje({ janta: 'nada' }), amanha).id, 'almoco');
});

test('quem desligou a comida, nunca anotou ou passou 7 dias sem anotar não é cobrado', () => {
  assert.equal(refeicaoDaFome(comHoje({}, { settings: { comidaLigada: { valor: false, quando: 1 } } }), as(16)), null);
  assert.equal(refeicaoDaFome(caderno(), as(16)), null);
  const ultima = (dia, refeicao = foi('nada')) => refeicaoDaFome(caderno({ comidas: { [dia]: { janta: refeicao } } }), as(16))?.id ?? null;
  assert.deepEqual([ultima('2026-10-18'), ultima('2026-10-17'), ultima('2026-10-20', { quando: 1, apagada: true })], ['lanche', null, null]);
});

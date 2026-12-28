import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  aguaDoDia, aguaLigada, falaDaAgua, jaTiraramDa, juntaCopos, metaDaAgua, metasComNova, ontemDe, poeCopos, temSede, tiraCopo,
} from '../../app/nucleo/agua.js';
import { caderno } from '../apoio/caderno.js';

const HOJE = '2026-10-24', ONTEM = '2026-10-23';
const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();
const com = (agua, settings = {}) => caderno({ cuidados: { [HOJE]: { agua } }, settings });
const copos = (agua) => aguaDoDia(com(agua), HOJE).copos;

test('quem nunca mexeu tem a água ligada, zero copos e a meta de 8', () => {
  assert.deepEqual(aguaDoDia(caderno(), HOJE), { copos: 0, meta: 8, parte: 0 });
  assert.equal(aguaLigada(caderno()), true);
  assert.equal(aguaLigada(caderno({ settings: { aguaLigada: { valor: false, quando: 1 } } })), false);
});

test('dois copos num aparelho e um no outro viram três, na ordem que for e quantas vezes juntar', () => {
  const celular = poeCopos({}, 'cel', 2), tablet = poeCopos({}, 'tab', 1), juntos = juntaCopos(celular, tablet);
  assert.equal(copos(juntos), 3);
  assert.deepEqual(juntaCopos(tablet, celular), { tab: 1, cel: 2 });
  assert.deepEqual(juntaCopos(juntos, juntaCopos(juntos, celular)), juntos, 'juntar de novo não conta em dobro');
});

test('tirar conta nos dois aparelhos', () => {
  const antes = { cel: 3 };
  assert.equal(copos(juntaCopos(tiraCopo(antes, 'cel'), tiraCopo(antes, 'tab'))), 1);
  assert.deepEqual(tiraCopo({ cel: 2, tab: 1 }, 'tab'), { cel: 2, tab: 1, 'tab-tab': 1 }, 'primeiro o próprio');
});

test('o total nunca fica abaixo de zero, e o mesmo copo tirado duas vezes não leva outro junto', () => {
  assert.deepEqual(tiraCopo({}, 'cel'), {});
  const um = { cel: 1 }, tirado = juntaCopos(tiraCopo(um, 'cel'), tiraCopo(um, 'tab'));
  assert.equal(copos(tirado), 0);
  assert.equal(copos(poeCopos(tirado, 'tab', 1)), 1, 'o copo seguinte aparece');
});

test('a parte de que alguém já tirou não serve para o próximo copo, mesmo com sobra', () => {
  assert.deepEqual([{ cel: 2, 'cel-cel': 1 }, { cel: 2, 'cel-tab': 1 }].map((agua) => jaTiraramDa(agua, 'cel')), [true, true]);
  assert.deepEqual([{}, { cel: 1 }, { cel: 1, tab: 2, 'tab-cel': 1 }].map((agua) => jaTiraramDa(agua, 'cel')), [false, false, false]);
});

test('dá para anotar até 24, a garrafa soma um com 23, e a soma de dois aparelhos aparece de verdade', () => {
  assert.equal(copos(poeCopos({ cel: 22 }, 'cel', 2)), 24);
  assert.equal(copos(poeCopos({ cel: 23 }, 'cel', 2)), 24);
  assert.equal(copos(poeCopos({ cel: 24 }, 'cel', 1)), 24);
  const somados = { cel: 20, tab: 15 };
  assert.equal(copos(somados), 35);
  assert.equal(poeCopos(somados, 'cel', 1), somados);
  assert.equal(copos(tiraCopo(somados, 'cel')), 34);
});

test('a meta nova vale de hoje em diante, de 4 a 16, e os dias passados ficam com a que tinham', () => {
  const settings = { metasDaAgua: metasComNova({ settings: { metasDaAgua: { '2026-10-20': { copos: 10, quando: 1 } } } }, HOJE, 12, 2) };
  assert.deepEqual(['2026-10-19', '2026-10-20', ONTEM, HOJE, '2026-11-02'].map((dia) => metaDaAgua({ settings }, dia)), [8, 10, 10, 12, 12]);
  const limite = (valor) => metasComNova({ settings: {} }, HOJE, valor, 1)[HOJE].copos;
  assert.deepEqual([3, 4, 16, 17].map(limite), [4, 4, 16, 16]);
});

test('a parte que já foi vai de 0 a 1, e passar da meta não passa do alto', () => {
  assert.deepEqual([2, 8, 11].map((n) => aguaDoDia(com({ cel: n }), HOJE).parte), [0.25, 1, 1]);
});

test('ontem é o dia de antes também na virada do mês', () => {
  assert.equal(ontemDe(as(0, 5)), ONTEM);
  assert.equal(ontemDe(new Date(2026, 10, 1, 12).getTime()), '2026-10-31');
});

test('a sede é das 15 horas em diante, com menos da metade da meta', () => {
  const sede = (quantos, meta, hora) => temSede({ copos: quantos, meta }, as(hora));
  assert.deepEqual([sede(3, 8, 14), sede(3, 8, 15), sede(4, 8, 15), sede(2, 5, 23), sede(3, 5, 23)], [false, true, false, true, false]);
});

test('as falas são as do desenho com 8 copos, e acompanham outra meta', () => {
  const falas = (meta, quais, hora = 10) => quais.map((quantos) => falaDaAgua({ copos: quantos, meta }, as(hora)));
  const [SECO, BOIANDO, SUBINDO, MAIS_UM, BATIDA, PASSOU] = ['Tô seco! Me ajuda?', 'Boa! Já tô boiando.', 'Tá subindo! Falta pouco.', 'Só mais um!', 'Meta batida! Tchibum!', 'Passou da meta. Tá ótimo!'];
  assert.deepEqual(falas(8, [0, 1, 3, 4, 6, 7, 8, 9]), [SECO, BOIANDO, BOIANDO, SUBINDO, SUBINDO, MAIS_UM, BATIDA, PASSOU]);
  assert.deepEqual(falas(4, [1, 2, 3, 4, 5]), [BOIANDO, SUBINDO, MAIS_UM, BATIDA, PASSOU]);
  assert.deepEqual(falas(16, [7, 8, 15, 16, 24]), [BOIANDO, SUBINDO, MAIS_UM, BATIDA, PASSOU]);
  assert.deepEqual(falas(8, [3, 4], 15), [SECO, SUBINDO], 'com sede ele não diz que está boiando');
});

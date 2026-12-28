import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  aguaDoDia, aguaLigada, coposQueFaltam, falaDaAgua, jaTiraramDa, juntaCopos, metaDaAgua, metasComNova, ontemDe, poeCopos, temSede, tiraCopo,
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

/** Quem anotou ontem, com tantos copos hoje e esta meta. */
const bebeu = (quantos, meta = 8, mudancas = {}) => caderno({
  cuidados: { [ONTEM]: { agua: { cel: 1 } }, [HOJE]: { agua: { cel: quantos } } }, settings: { metasDaAgua: { [HOJE]: { copos: meta, quando: 1 } } }, ...mudancas,
});

test('a água esperada cresce com o dia: um quarto da meta ao meio-dia, metade às 15 e três quartos às 19', () => {
  const faltam = (meta, ...horas) => horas.map((hora) => coposQueFaltam(bebeu(0, meta), hora));
  const horas = [as(0), as(11, 59), as(12), as(14, 59), as(15), as(18, 59), as(19), as(23, 59)];
  assert.deepEqual(faltam(8, ...horas), [0, 0, 2, 2, 4, 4, 6, 6]);
  assert.deepEqual(faltam(5, ...horas), [0, 0, 2, 2, 3, 3, 4, 4], 'meio copo que falta é um copo');
  assert.deepEqual([3, 4, 5, 6, 7].map((copos) => coposQueFaltam(bebeu(copos), as(19))), [3, 2, 1, 0, 0]);
  assert.deepEqual([temSede(bebeu(3), as(15)), temSede(bebeu(4), as(15))], [true, false]);
});

test('quem desligou a água, nunca anotou ou passou 7 dias sem anotar não deixa o Kilo com sede. Um copo e ele volta a acompanhar', () => {
  const ultimo = (dia, copos = 1) => coposQueFaltam(caderno({ cuidados: { [dia]: { agua: { cel: copos } } } }), as(19));
  assert.equal(coposQueFaltam(bebeu(0, 8, { settings: { aguaLigada: { valor: false, quando: 1 } } }), as(19)), 0);
  assert.equal(coposQueFaltam(caderno(), as(19)), 0);
  assert.deepEqual(['2026-10-18', '2026-10-17'].map((dia) => ultimo(dia)), [6, 0]);
  assert.equal(ultimo('2026-10-20', 0), 0, 'copo posto e tirado não é anotação');
  assert.equal(ultimo(HOJE), 5);
});

test('as falas são as do desenho com 8 copos, e acompanham outra meta', () => {
  const falas = (meta, quais, hora = 10) => quais.map((quantos) => falaDaAgua(bebeu(quantos, meta), as(hora)));
  const [SECO, BOIANDO, SUBINDO, MAIS_UM, BATIDA, PASSOU] = ['Tô seco! Me ajuda?', 'Boa! Já tô boiando.', 'Tá subindo! Falta pouco.', 'Só mais um!', 'Meta batida! Tchibum!', 'Passou da meta. Tá ótimo!'];
  assert.deepEqual(falas(8, [0, 1, 3, 4, 6, 7, 8, 9]), [SECO, BOIANDO, BOIANDO, SUBINDO, SUBINDO, MAIS_UM, BATIDA, PASSOU]);
  assert.deepEqual(falas(4, [1, 2, 3, 4, 5]), [BOIANDO, SUBINDO, MAIS_UM, BATIDA, PASSOU]);
  assert.deepEqual(falas(16, [7, 8, 15, 16, 24]), [BOIANDO, SUBINDO, MAIS_UM, BATIDA, PASSOU]);
  assert.deepEqual(falas(8, [3, 4], 15), [SECO, SUBINDO], 'com sede ele não diz que está boiando');
  assert.equal(falaDaAgua(caderno(), as(19)), 'Bora beber um copo?', 'sem sede, ele não diz que está seco');
});

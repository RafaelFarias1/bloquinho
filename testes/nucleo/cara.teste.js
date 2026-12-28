import assert from 'node:assert/strict';
import { test } from 'node:test';
import { caraDoDia, caraDoDiaPassado } from '../../app/nucleo/cara.js';
import { caderno, registro, rodada } from '../apoio/caderno.js';

const HOJE = '2026-10-24', as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime(), TARDE = as(15), NAO = { valor: false, quando: 1 };
const foi = (como) => ({ quando: 1, como, prato: [] });
/** Treinou no dia 20, às 9 horas: às 15 ninguém está na hora do treino. */
const FEITO = { sessions: [rodada({ closedAt: rodada().startedAt + 3600e3 })], logs: [registro()] };
const EM_ORDEM = { cuidados: { [HOJE]: { agua: { cel: 4 } } }, comidas: { [HOJE]: { almoco: foi('normal') } }, sonos: { s: { dia: HOJE, deitou: as(0), acordou: as(7), meta: 420, quando: 1, como: null, respondeu: 0 } } };
const SEDE = { cuidados: { [HOJE]: { agua: { cel: 2 } } } }, FOME = { comidas: { [HOJE]: { cafe: foi('normal') } } }, SONO = { sonos: { s: { ...EM_ORDEM.sonos.s, acordou: as(5) } } };
const cara = (partes, agora = TARDE) => caraDoDia(caderno(Object.assign({}, FEITO, EM_ORDEM, ...partes)), agora);

test('cada coisa que falta muda a cara, e elas se juntam', () => {
  const faltas = [[], [SEDE], [FOME], [SONO], [SEDE, FOME], [SEDE, SONO], [FOME, SONO], [SEDE, FOME, SONO]].map((partes) => cara(partes));
  assert.deepEqual(faltas.map(({ falta }) => falta), ['', 'sede', 'fome', 'sono', 'sede-e-fome', 'sede-e-sono', 'fome-e-sono', 'sede-e-fome-e-sono']);
  assert.deepEqual(faltas.map(({ botao }) => botao), [null, 'agua', 'comida', null, 'agua', 'agua', 'comida', 'agua'], 'a água vem antes da comida');
  const { copos, refeicao, cansaco } = faltas.at(-1);
  assert.deepEqual([copos, refeicao.id, cansaco], [2, 'lanche', 'Dormiu 5 h']);
});

test('forte é tudo em ordem com algo anotado hoje, no que está ligado', () => {
  const nada = { cuidados: {}, comidas: {}, sonos: {} };
  assert.deepEqual([cara([]).forte, cara([nada]).forte, cara([SEDE]).forte], [true, false, false]);
  for (const um of ['cuidados', 'comidas', 'sonos']) assert.equal(cara([nada, { [um]: EM_ORDEM[um] }]).forte, true, um);
  assert.equal(cara([nada, { cuidados: EM_ORDEM.cuidados, settings: { aguaLigada: NAO } }]).forte, false);
  assert.equal(cara([nada, { cuidados: { '2026-10-23': EM_ORDEM.cuidados[HOJE] } }], as(9)).forte, false, 'ontem não conta');
});

test('perto da hora de costume e para quem nunca treinou, o botão é do treino, e a cara continua', () => {
  const ontem = new Date(2026, 9, 23, 15).getTime(), treinaAs15 = { sessions: [rodada({ startedAt: ontem, closedAt: ontem + 3600e3 })] };
  for (const partes of [[SEDE, FOME, treinaAs15], [SEDE, FOME, { sessions: [], logs: [] }]]) {
    const { falta, botao } = cara(partes);
    assert.deepEqual([falta, botao], ['sede-e-fome', null]);
  }
});

test('depois do treino de hoje, a sede e a fome ficam com o botão mesmo na hora de costume', () => {
  assert.equal(cara([SEDE, { sessions: [rodada({ startedAt: as(14), closedAt: as(14, 50) })] }]).botao, 'agua');
});

/** A cara do mesmo dia, visto depois. */
const passado = (partes, ajustes = {}) => { const { falta, forte } = caraDoDiaPassado(caderno({ cuidados: {}, comidas: {}, sonos: {}, ...Object.assign({}, ...partes), settings: ajustes }), HOJE); return falta || (forte ? 'forte' : ''); };
const copos = (quantos) => ({ cuidados: { [HOJE]: { agua: { cel: quantos } } } }), refeicoes = (...como) => ({ comidas: { [HOJE]: Object.fromEntries(como.map((um, i) => [['cafe', 'almoco', 'lanche', 'janta'][i], foi(um)])) } });

test('num dia passado, só falta o que foi anotado e ficou abaixo da meta', () => {
  assert.deepEqual([passado([]), passado([copos(0)]), passado([copos(8)]), passado([copos(7)]), passado([SONO])], ['', '', 'forte', 'sede', 'sono']);
  assert.equal(passado([copos(3), refeicoes('besteira', 'nada'), SONO]), 'sede-e-fome-e-sono');
  assert.equal(passado([copos(9)], { metasDaAgua: { [HOJE]: { copos: 10, quando: 1 } } }), 'sede', 'a meta é a daquele dia');
});

test('num dia passado, a fome pede 2 refeições anotadas que não foram boas', () => {
  assert.deepEqual([passado([refeicoes('besteira')]), passado([refeicoes('normal', 'normal', 'normal', 'besteira')]), passado([refeicoes('normal')]), passado([refeicoes('normal', 'besteira', 'nada')])], ['forte', 'forte', 'forte', 'fome']);
});

test('num dia passado, o que está desligado não muda a cara', () => {
  const tudoMal = [copos(3), refeicoes('besteira', 'nada'), SONO];
  assert.deepEqual([passado(tudoMal, { aguaLigada: NAO }), passado(tudoMal, { aguaLigada: NAO, comidaLigada: NAO }), passado(tudoMal, { aguaLigada: NAO, comidaLigada: NAO, sonoLigado: NAO })], ['fome-e-sono', 'sono', '']);
});

test('com um treino aberto a cara não muda', () => {
  const { falta, botao, forte } = cara([SEDE, FOME, SONO, { sessions: [...FEITO.sessions, rodada({ id: 'aberta', startedAt: as(14, 30) })] }]);
  assert.deepEqual([falta, botao, forte], ['', null, false]);
});

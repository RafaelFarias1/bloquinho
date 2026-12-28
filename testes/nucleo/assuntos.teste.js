import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assuntosLigados, destaqueDaSemana, separaPorDia } from '../../app/nucleo/assuntos.js';
import { fichaEmBranco, montaAtividade } from '../../app/nucleo/atividades.js';
import { diasDaSemana } from '../../app/nucleo/calendario.js';
import { caderno, registro, rodada } from '../apoio/caderno.js';

/** A semana de 18 a 24 de outubro de 2026, e a de antes. */
const ESTA = '2026-10-18', PASSADA = '2026-10-11', NAO = { valor: false, quando: 1 }, dia = (n) => `2026-10-${n}`;
const as = (n, hora) => new Date(2026, 9, n, hora).getTime();
const copos = (dias) => Object.fromEntries(Object.entries(dias).map(([n, quantos]) => [dia(n), { agua: { cel: quantos } }]));
const cheios = (...dias) => copos(Object.fromEntries(dias.map((n) => [n, 8])));
const noites = (dias) => Object.fromEntries(Object.entries(dias).map(([n, horas]) => [`n${n}`, { dia: dia(n), deitou: as(+n, 0), acordou: as(+n, horas), meta: 420, quando: 1, como: null, respondeu: 0 }]));
const corrida = (n) => montaAtividade(fichaEmBranco(dia(n), 'Corrida'), `corrida-${n}`, as(24, 20));
const meu = (partes) => caderno({ cuidados: {}, comidas: {}, sonos: {}, veioTudo: true, ...partes, settings: partes.settings ?? {} });
const cheio = (dados, n) => { const separado = separaPorDia(dados); return assuntosLigados(dados).filter(({ encheu }) => encheu(separado, dia(n))).map(({ id }) => id); };
const destaque = (dados, domingo = ESTA) => { const { assunto, dias, recorde } = destaqueDaSemana(separaPorDia(dados), diasDaSemana(domingo)); return [assunto.id, dias, recorde]; };

test('a água pede todos os copos e o sono todas as horas, com a meta daquele dia', () => {
  const dados = meu({ cuidados: copos({ 19: 7, 20: 8, 21: 9, 22: 10 }), sonos: noites({ 19: 6, 20: 7 }), settings: { metasDaAgua: { [dia(21)]: { copos: 10, quando: 1 } } } });
  assert.deepEqual([19, 20, 21, 22].map((n) => cheio(dados, n)), [[], ['agua', 'sono'], [], ['agua']]);
});

test('um treino e qualquer atividade enchem a parte do treino', () => {
  const dados = meu({ sessions: [rodada({ closedAt: as(20, 10) }), corrida(22), rodada({ id: 'vazia', startedAt: as(23, 9) })], logs: [registro()] });
  assert.deepEqual([20, 21, 22, 23].map((n) => cheio(dados, n)), [['treino'], [], ['treino'], []]);
});

test('o que está desligado não aparece, e o treino está sempre ligado', () => {
  const ligados = (settings) => assuntosLigados(meu({ settings })).map(({ nome }) => nome);
  assert.deepEqual(ligados({}), ['Treino', 'Água', 'Comida', 'Sono']);
  assert.deepEqual([ligados({ comidaLigada: NAO }), ligados({ aguaLigada: NAO, comidaLigada: NAO, sonoLigado: NAO })], [['Treino', 'Água', 'Sono'], ['Treino']]);
});

test('o destaque é o assunto ligado que encheu em mais dias, e no empate vale a ordem', () => {
  const dados = { cuidados: cheios(19, 20, 21), sonos: noites({ 19: 7, 20: 7, 21: 7 }) };
  assert.deepEqual(destaque(meu(dados)).slice(0, 2), ['agua', 3]);
  assert.deepEqual(destaque(meu({ ...dados, sessions: [18, 19, 20].map(corrida) })).slice(0, 2), ['treino', 3]);
  assert.deepEqual(destaque(meu({ ...dados, settings: { aguaLigada: NAO } })).slice(0, 2), ['sono', 3]);
  assert.deepEqual(destaque(meu({})), ['treino', 0, false], 'semana vazia');
});

test('é recorde só acima de todas as outras semanas, no mesmo assunto', () => {
  const antes = cheios(12, 13, 14);
  assert.deepEqual(destaque(meu({ cuidados: { ...antes, ...cheios(18, 19, 20, 21) } })), ['agua', 4, true]);
  assert.deepEqual(destaque(meu({ cuidados: { ...antes, ...cheios(18, 19, 20) } })), ['agua', 3, false], 'igualar não é passar');
  assert.deepEqual(destaque(meu({ cuidados: { ...antes, ...cheios(18, 19, 20, 21) } }), PASSADA), ['agua', 3, false], 'a semana mais nova também compara');
  assert.deepEqual(destaque(meu({ cuidados: cheios(19), sessions: [12, 13].map(corrida) })), ['agua', 1, true], 'treino não se compara com água');
});

test('na primeira semana da pessoa não tem recorde, nem antes de tudo chegar da conta', () => {
  assert.deepEqual(destaque(meu({ cuidados: cheios(18, 19) })), ['agua', 2, false]);
  const dados = { cuidados: { ...copos({ 12: 3 }), ...cheios(18, 19) } };
  assert.deepEqual([destaque(meu(dados))[2], destaque(meu({ ...dados, veioTudo: false }))[2]], [true, false]);
  assert.equal(destaque(meu({ sessions: [12, 19, 20].map(corrida), veioTudo: false }))[2], true, 'os treinos não dependem disso');
});

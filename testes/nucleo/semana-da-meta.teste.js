import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assuntosLigados, separaPorDia } from '../../app/nucleo/assuntos.js';
import { diasDaSemana } from '../../app/nucleo/calendario.js';
import { semanaDaMeta } from '../../app/nucleo/semana-da-meta.js';
import { AGORA, ESTA_SEMANA, semanas } from '../apoio/semanas.js';

/** A semana de 25 a 31 de outubro de 2026. Agora é quarta, 28. */
const DIAS = diasDaSemana(ESTA_SEMANA), SABADO_PASSADO = '2026-10-24', NAO = { valor: false, quando: 1 }, SIM = { valor: true, quando: 1 };
const copos = (...quantos) => Object.fromEntries(quantos.map((n, i) => [DIAS[i], { agua: { cel: n } }]));
const refeicoes = (como) => Object.fromEntries(como.map((um, i) => [['cafe', 'almoco', 'lanche', 'janta'][i], { como: um, prato: [], quando: 1 }]));
const comidas = (...dias) => Object.fromEntries(dias.map((como, i) => [DIAS[i], refeicoes(como)]));
const noites = (...horas) => Object.fromEntries(horas.map((n, i) => { const acordou = new Date(2026, 9, 25 + i, 9).getTime(); return [`n${i}`, { dia: DIAS[i], deitou: acordou - n * 3600e3, acordou, meta: 420, quando: 1, como: null, respondeu: 0 }]; }));
const meu = (partes = {}, treinos = [2]) => ({ ...semanas(treinos, partes.settings), cuidados: {}, comidas: {}, sonos: {}, ...Object.fromEntries(Object.entries(partes).filter(([nome]) => nome !== 'settings')) });
const linhas = (dados) => semanaDaMeta(dados, AGORA).map(({ nome, feitos, meta }) => `${nome} ${feitos} de ${meta}`);
const BOAS = ['normal', 'caprichei', 'normal', 'besteira'], FRACAS = ['normal', 'normal', 'besteira', 'nada'];

test('sem nada anotado, são quatro linhas, com 5 dias de dieta', () => {
  assert.deepEqual(linhas(meu({}, [0])), ['Treino 0 de 3', 'Água 0 de 7', 'Comida 0 de 5', 'Sono 0 de 7']);
});

test('conta os dias cheios: todos os copos, 3 das 4 refeições boas e todas as horas', () => {
  const dados = meu({ cuidados: copos(8, 7, 9), comidas: comidas(BOAS, FRACAS, BOAS, BOAS), sonos: noites(7, 6, 8) });
  assert.deepEqual(linhas(dados), ['Treino 2 de 3', 'Água 2 de 7', 'Comida 3 de 5', 'Sono 2 de 7']);
  const separado = separaPorDia(dados), noCalendario = assuntosLigados(dados).map(({ encheu }) => DIAS.filter((dia) => encheu(separado, dia)).length);
  assert.deepEqual(semanaDaMeta(dados, AGORA).slice(1).map(({ feitos }) => feitos), noCalendario.slice(1), 'os mesmos dias do Calendário');
});

test('a semana começa no domingo, e cada dia vale com a meta de água dele', () => {
  const dados = meu({ cuidados: { ...copos(8, 8, 8, 8), [SABADO_PASSADO]: { agua: { cel: 8 } } }, settings: { metasDaAgua: { [DIAS[3]]: { copos: 9, quando: 1 } } } });
  assert.equal(linhas(dados)[1], 'Água 3 de 7', 'hoje pede 9, e os dias passados continuam com 8');
});

test('os treinos são os do fogo: jiu-jitsu enche o dia no Calendário, e aqui não conta', () => {
  const dados = meu();
  dados.sessions.push({ id: 'jiu', kind: 'free', wid: null, name: 'Jiu-jitsu', startedAt: AGORA - 3600e3, closedAt: AGORA - 3600e3, minutes: 60 });
  assert.equal(linhas(dados)[0], 'Treino 2 de 3');
});

test('quem segue uma dieta vê Dieta, e quem passa do número vê o que fez', () => {
  const comidasDeSeis = comidas(...Array(6).fill(BOAS));
  assert.equal(linhas(meu({ comidas: comidasDeSeis, settings: { segueDieta: SIM } }))[2], 'Dieta 6 de 5');
  assert.equal(linhas(meu({ comidas: comidasDeSeis, settings: { segueDieta: NAO, diasDeDieta: { valor: 2, quando: 1 } } }))[2], 'Comida 6 de 2');
});

test('o que está desligado sai, e o treino fica sempre', () => {
  assert.deepEqual(linhas(meu({ settings: { aguaLigada: NAO } })), ['Treino 2 de 3', 'Comida 0 de 5', 'Sono 0 de 7']);
  assert.deepEqual(linhas(meu({ settings: { aguaLigada: NAO, comidaLigada: NAO, sonoLigado: NAO } })), ['Treino 2 de 3']);
});

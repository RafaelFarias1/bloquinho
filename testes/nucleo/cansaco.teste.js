import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cansacoDeHoje } from '../../app/nucleo/cansaco.js';
import { caderno } from '../apoio/caderno.js';

const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime(), AGORA = as(19);
const sono = (deitou, acordou, como = null, resto = {}) => ({ dia: '2026-10-23', deitou, acordou, meta: 420, quando: 1, como, respondeu: como ? 1 : 0, ...resto });
const cansaco = (sonos, settings = {}) => cansacoDeHoje(caderno({ sonos: Object.fromEntries(sonos.map((um, i) => [`s${i}`, um])), settings }), AGORA);

test('dormir menos de 6 horas cansa, e a frase tem as horas dormidas', () => {
  assert.equal(cansaco([sono(as(1), as(6))]), 'Dormiu 5 h');
  assert.equal(cansaco([sono(as(1), as(6, 59))]), 'Dormiu 5 h 59');
  assert.equal(cansaco([sono(as(1), as(7))]), null);
});

test('acordar moído cansa, e com pouco sono valem as horas', () => {
  assert.equal(cansaco([sono(as(-1), as(7), 'moido')]), 'Acordou moído');
  assert.equal(cansaco([sono(as(2), as(7), 'moido')]), 'Dormiu 5 h');
  assert.equal(cansaco([sono(as(-1), as(7), 'normal')]), null);
  assert.equal(cansaco([sono(as(1), undefined, 'moido', { semHora: true })]), 'Acordou moído', 'sem saber a hora de acordar');
});

test('a noite partida se soma, e vale como a pessoa acordou por último', () => {
  assert.equal(cansaco([sono(as(-1), as(2)), sono(as(3), as(6))]), null);
  assert.equal(cansaco([sono(as(-1), as(3), 'moido'), sono(as(4), as(8), 'novo')]), null);
  assert.equal(cansaco([sono(as(-1), as(3), 'moido'), sono(as(4), as(8))]), 'Acordou moído');
});

test('sem a noite de hoje, com só um cochilo ou com o sono desligado, ele não fica cansado', () => {
  assert.equal(cansaco([]), null);
  assert.equal(cansaco([sono(as(-20), as(-17), 'moido')]), null, 'a noite de ontem');
  assert.equal(cansaco([sono(as(14), as(14, 30), 'moido')]), null, 'um cochilo não diz como foi a noite');
  assert.equal(cansaco([sono(as(1), as(5, 30)), sono(as(14), as(15))]), 'Dormiu 5 h 30', 'dormir de tarde soma');
  assert.equal(cansaco([sono(as(1), as(5, 30)), sono(as(14), as(15, 30))]), null);
  assert.equal(cansaco([sono(as(8), as(12))]), 'Dormiu 4 h', 'a noite de quem dorme de dia');
  assert.equal(cansaco([sono(as(1), as(6), 'moido')], { sonoLigado: { valor: false, quando: 1 } }), null);
});

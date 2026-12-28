import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diasDaFicha, diasDeAcordar, fichaDoSono, horaQueAcordou, horasDaFicha, precisaDoDia, respostaDaFicha } from '../../app/nucleo/ficha-do-sono.js';

const HOJE = '2026-10-24', ONTEM = '2026-10-23', as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime(), AGORA = as(9);
const ficha = (mudancas) => ({ ...fichaDoSono(), ...mudancas });
const horas = (mudancas, sono = null, agora = AGORA) => horasDaFicha(ficha(mudancas), sono, agora);
const ANTES = /antes de deitar/, FUTURO = /ainda não chegou/, DEMAIS = /até 24 horas/;

test('a ficha nova vem toda em branco, e a de corrigir com o que foi anotado', () => {
  const abre = (sono) => {
    const { veio, ...resto } = fichaDoSono(sono);
    assert.deepEqual(veio, { deitou: resto.deitou, acordou: resto.acordou, como: resto.como });
    return resto;
  };
  assert.deepEqual(abre(), { id: null, dia: null, deitou: '', acordou: '', como: null, erro: '' });
  assert.deepEqual(abre({ id: 's', deitou: as(-1), acordou: as(7), como: 'novo' }), { id: 's', dia: HOJE, deitou: '23:00', acordou: '07:00', como: 'novo', erro: '' });
  assert.deepEqual(abre({ id: 's', deitou: as(-1), semHora: true, como: null }), { id: 's', dia: null, deitou: '23:00', acordou: '', como: null, erro: '' });
  assert.equal(diasDaFicha(AGORA).length, 7);
});

test('quem deitou depois da hora de acordar deitou na véspera', () => {
  assert.deepEqual(horas({ dia: HOJE, deitou: '23:10', acordou: '07:00' }), { deitou: as(-1, 10), acordou: as(7) });
  assert.deepEqual(horas({ dia: HOJE, deitou: '00:30', acordou: '07:00' }), { deitou: as(0, 30), acordou: as(7) });
  assert.deepEqual(horas({ dia: ONTEM, deitou: '14:00', acordou: '14:30' }), { deitou: as(-10), acordou: as(-10, 30) });
  assert.deepEqual(horas({ dia: HOJE, deitou: '07:00', acordou: '07:00' }), { deitou: as(-17), acordou: as(7) }, 'até 24 horas pode');
});

test('diz o que falta e não aceita hora que ainda não chegou', () => {
  assert.match(horas({}).erro, /o dia/);
  assert.match(horas({ dia: HOJE }).erro, /hora de deitar/);
  assert.match(horas({ dia: HOJE, deitou: '23:00' }).erro, /hora de acordar/);
  assert.match(horas({ dia: HOJE, deitou: '01:00', acordou: '09:01' }).erro, FUTURO);
  assert.ok(horas({ dia: HOJE, deitou: '01:00', acordou: '09:00' }).acordou);
});

test('na correção o app não pergunta o dia, e sem mexer nas horas elas ficam como estavam', () => {
  const sono = { id: 's', deitou: as(-1), acordou: as(7), como: null };
  assert.deepEqual(horasDaFicha({ ...fichaDoSono(sono), acordou: '06:30' }, sono, AGORA), { deitou: as(-1), acordou: as(6, 30) });
  const nenhum = { id: 's', deitou: as(8), acordou: as(8), como: null };
  assert.deepEqual(horasDaFicha(fichaDoSono(nenhum), nenhum, AGORA), { deitou: as(8), acordou: as(8) }, 'um sono de zero minutos não vira um de 24 horas');
});

test('a noite sem hora de acordar se completa sem perguntar o dia, ou continua sem ela', () => {
  const sono = { id: 's', deitou: as(-1), semHora: true, como: null }, base = fichaDoSono(sono);
  assert.deepEqual(horasDaFicha({ ...base, acordou: '07:00' }, sono, AGORA), { deitou: as(-1), acordou: as(7) });
  assert.match(horasDaFicha({ ...base, acordou: '10:00' }, sono, AGORA).erro, FUTURO);
  assert.deepEqual(horasDaFicha({ ...base, deitou: '22:00' }, sono, AGORA), { deitou: as(-2) });
  assert.match(horasDaFicha({ ...base, deitou: '' }, sono, AGORA).erro, /hora de deitar/);
});

test('a hora de deitar corrigida fica no dia mais perto da marcada, na véspera ou no dia seguinte', () => {
  const corrige = (deitou, mudancas, agora = AGORA) => {
    const sono = { id: 's', deitou, semHora: true, como: null };
    return horasDaFicha({ ...fichaDoSono(sono), ...mudancas }, sono, agora);
  };
  for (const agora of [AGORA, as(81)]) {
    assert.deepEqual(corrige(as(0, 20), { deitou: '23:50', acordou: '07:00' }, agora), { deitou: as(-1, 50), acordou: as(7) });
    assert.deepEqual(corrige(as(-1, 50), { deitou: '00:20', acordou: '07:00' }, agora), { deitou: as(0, 20), acordou: as(7) });
  }
  assert.deepEqual(corrige(as(0, 20), { deitou: '23:50' }), { deitou: as(-1, 50) });
  assert.deepEqual(corrige(as(-1, 50), { deitou: '00:20' }), { deitou: as(0, 20) });
  assert.match(corrige(as(8), { deitou: '09:30' }).erro, FUTURO);
});

test('o sono que já tem as duas horas também se corrige atravessando a meia-noite', () => {
  const corrige = (deitou, acordou, mudancas) => {
    const sono = { id: 's', deitou, acordou, como: null };
    return horasDaFicha({ ...fichaDoSono(sono), ...mudancas }, sono, AGORA);
  };
  assert.deepEqual(corrige(as(-2), as(0, 20), { acordou: '23:50' }), { deitou: as(-2), acordou: as(-1, 50) });
  assert.deepEqual(corrige(as(-2), as(-1, 50), { acordou: '00:20' }), { deitou: as(-2), acordou: as(0, 20) });
  assert.deepEqual(corrige(as(0, 20), as(7), { deitou: '23:50' }), { deitou: as(-1, 50), acordou: as(7) });
  assert.deepEqual(corrige(as(-24), as(-4), { acordou: '07:00' }), { deitou: as(-24), acordou: as(-17) }, 'quem tocou em "Acordei!" só de noite');
  assert.deepEqual(corrige(as(-12), as(7), { deitou: '00:00', acordou: '06:00' }), { deitou: as(0), acordou: as(6) }, 'quem trocou meio-dia por meia-noite');
});

test('faltou o "Acordei!": até 24 horas basta a hora', () => {
  const sono = { deitou: as(-1), ate: as(7) };
  assert.equal(precisaDoDia(sono, AGORA), false);
  assert.match(horaQueAcordou(sono, {}, AGORA).erro, /hora de acordar/);
  assert.deepEqual(horaQueAcordou(sono, { escrita: '07:20' }, AGORA), { deitou: as(-1), acordou: as(7, 20) });
  assert.match(horaQueAcordou(sono, { escrita: '22:30' }, AGORA).erro, FUTURO);
});

test('depois de 24 horas a pessoa diz também o dia, e o app explica o que não dá', () => {
  const sono = { deitou: as(-1), ate: as(7) }, agora = as(40), responde = (dia, escrita) => horaQueAcordou(sono, { dia, escrita }, agora);
  assert.deepEqual([precisaDoDia(sono, as(23)), precisaDoDia(sono, agora)], [false, true]);
  assert.deepEqual(diasDeAcordar(sono), [ONTEM, HOJE]);
  assert.match(responde(null, '07:00').erro, /o dia/);
  assert.match(responde(ONTEM, '22:00').erro, ANTES);
  assert.match(responde(HOJE, '23:30').erro, DEMAIS);
  assert.equal(responde(HOJE, '07:00').acordou, as(7));
});

test('o que chega de outro aparelho com a folha aberta só muda se a pessoa mexeu naquilo', () => {
  const aberta = { id: 's', deitou: as(-1), acordou: as(7), como: null }, chegou = { ...aberta, acordou: as(6), como: 'novo' }, base = fichaDoSono(aberta);
  assert.deepEqual([horasDaFicha({ ...base, como: 'moido' }, chegou, AGORA).acordou, respostaDaFicha({ ...base, como: 'moido' }, chegou)], [as(6), 'moido']);
  assert.deepEqual([horasDaFicha({ ...base, acordou: '06:30' }, chegou, AGORA).acordou, respostaDaFicha({ ...base, acordou: '06:30' }, chegou)], [as(6, 30), 'novo']);
});

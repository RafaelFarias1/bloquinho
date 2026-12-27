import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ehPrimeiroDia, rodadaFeitaHoje, treinoEmDestaque, treinosNaOrdem } from '../../app/nucleo/destaque.js';
import { arrumaRodadas } from '../../app/nucleo/fechamento.js';
import { caderno, exercicio, registro, rodada } from '../apoio/caderno.js';

const HORA = 3600e3, DIA = 24 * HORA, comeco = rodada().startedAt;
const treino = (id, mudancas = {}) => ({ id, name: id, exercises: [exercicio('normal', { id: `${id}-1` }), exercicio('normal', { id: `${id}-2` })], ...mudancas });
const TRES = () => [treino('A'), treino('B'), treino('C')];

/** Um caderno em que cada item é [treino, há quantos dias, encerrada]. Todas têm um exercício anotado. */
function comRodadas(feitas, workouts = TRES()) {
  const meu = caderno({ workouts });
  feitas.forEach(([wid, dia, encerrada = true], i) => {
    const startedAt = comeco + dia * DIA;
    meu.sessions.push(rodada({ id: `s${i}`, wid, startedAt, closedAt: encerrada ? startedAt + HORA : null }));
    meu.logs.push(registro({ id: `l${i}`, sid: `s${i}`, wid, eid: `${wid}-1`, ts: startedAt + HORA / 2 }));
  });
  return meu;
}
const destaque = (...dados) => treinoEmDestaque(comRodadas(...dados))?.id;

test('segue a ordem da lista e, depois do último, volta ao primeiro', () => {
  assert.equal(destaque([]), 'A');
  assert.equal(destaque([['A', 0]]), 'B');
  assert.equal(destaque([['A', 0], ['B', 1], ['C', 2]]), 'A');
  assert.equal(destaque([['C', 2], ['A', 0]]), 'A', 'vale o feito por último, não o último da lista guardada');
});

test('o treino que ficou aberto aparece antes', () => {
  assert.equal(destaque([['C', 0, false], ['A', 1]]), 'C');
  assert.equal(destaque([['C', 0, false], ['A', 1, false]]), 'A', 'com dois abertos, o mais recente');
});

test('encerrado pela metade conta como feito, também quando o app encerra sozinho', () => {
  const meu = comRodadas([['A', 0, false]]);
  assert.equal(treinoEmDestaque(meu).id, 'A');
  arrumaRodadas(meu, comeco + DIA);
  assert.equal(treinoEmDestaque(meu).id, 'B');
});

test('aberto sem nada anotado não conta: depois de 6 horas some e volta ao destaque', () => {
  const meu = comRodadas([['A', 0]]);
  meu.sessions.push(rodada({ id: 'vazia', wid: 'B', startedAt: comeco + DIA }));
  arrumaRodadas(meu, comeco + 2 * DIA);
  assert.equal(meu.sessions.length, 1);
  assert.equal(treinoEmDestaque(meu).id, 'B');
});

test('com um treino próprio, o exemplo nunca fica em destaque e vai para o fim da lista', () => {
  const lista = [treino('exemplo', { example: true }), treino('A'), treino('B')];
  assert.equal(destaque([], lista), 'A');
  assert.equal(destaque([['B', 0]], lista), 'A');
  assert.deepEqual(treinosNaOrdem({ workouts: lista }).map(({ id }) => id), ['A', 'B', 'exemplo']);
  assert.equal(destaque([], [treino('exemplo', { example: true })]), 'exemplo', 'sozinho, é ele');
  const aberto = comRodadas([], lista);
  aberto.sessions.push(rodada({ wid: 'exemplo' }));
  assert.equal(treinoEmDestaque(aberto).id, 'A', 'nem aberto');
});

test('treino sem exercício não prende a fila, e sem treino não tem destaque', () => {
  assert.equal(destaque([['A', 0]], [treino('A'), treino('B', { exercises: [] }), treino('C')]), 'C');
  assert.equal(destaque([], [treino('B', { exercises: [] })]), 'B');
  assert.equal(destaque([], []), undefined);
});

test('o último feito foi apagado: vale o de antes dele', () => {
  assert.equal(destaque([['A', 0], ['sumiu', 1]]), 'B');
});

test('feito hoje vale até a meia-noite', () => {
  const meu = comRodadas([['A', 0]]), fim = new Date(2026, 9, 20, 23, 59, 59).getTime();
  assert.equal(rodadaFeitaHoje(meu, fim).id, 's0');
  assert.equal(rodadaFeitaHoje(meu, fim + 1000), null);
});

test('quem começou outro treino depois do feito não vê mais o de hoje como o fim', () => {
  const meu = comRodadas([['A', 0]]);
  meu.sessions.push(rodada({ id: 'nova', wid: 'B', startedAt: comeco + 2 * HORA }), rodada({ id: 'corrida', kind: 'free', wid: null, closedAt: comeco }));
  assert.equal(rodadaFeitaHoje(meu, comeco + 3 * HORA), null);
});

test('é o primeiro dia até montar um treino ou anotar um exercício', () => {
  const exemplo = treino('exemplo', { example: true });
  assert.equal(ehPrimeiroDia(caderno({ workouts: [] })), true);
  assert.equal(ehPrimeiroDia(caderno({ workouts: [exemplo] })), true);
  assert.equal(ehPrimeiroDia(caderno({ workouts: [exemplo, treino('A')] })), false);
  assert.equal(ehPrimeiroDia(caderno({ workouts: [], logs: [registro()] })), false);
});

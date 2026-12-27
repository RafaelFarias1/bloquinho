import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ATIVIDADES, GOLPES, dadosDaFicha, ehJiuJitsu, fichaDaAtividade, montaAtividade, nomeDoMotivo } from '../../app/nucleo/atividades.js';

const AGORA = new Date(2026, 9, 24, 19, 30).getTime();
const ficha = (mudancas) => ({ dia: '2026-10-24', atividade: ' Corrida ', minutos: 60, nota: '', kimono: true, rolas: 0, golpes: [], outrosGolpes: '', ...mudancas });

test('reconhece jiu-jitsu escrito de vários jeitos', () => {
  for (const nome of ['Jiu-jitsu', 'JIU JITSU', 'treino de BJJ']) assert.ok(ehJiuJitsu(nome));
  for (const nome of ['Judô', '', undefined]) assert.equal(ehJiuJitsu(nome), false);
});

test('atividade de hoje guarda a hora de agora, e de outro dia o meio-dia', () => {
  const hoje = montaAtividade(ficha(), 'a1', AGORA);
  assert.deepEqual(hoje, { id: 'a1', kind: 'free', wid: null, name: 'Corrida', startedAt: AGORA, closedAt: AGORA, minutes: 60, note: null, details: null });
  assert.equal(montaAtividade(ficha({ dia: '2026-10-20' }), 'a2', AGORA).startedAt, new Date(2026, 9, 20, 12).getTime());
});

test('jiu-jitsu guarda a ficha, com os golpes escritos à mão e sem repetir', () => {
  const { details, note } = montaAtividade(ficha({ atividade: 'Jiu-jitsu', kimono: false, rolas: 5, golpes: ['Armlock'], outrosGolpes: 'berimbolo, , Armlock', nota: ' passagem ' }), 'a3', AGORA);
  assert.deepEqual(details, { tipo: 'bjj', kimono: false, rolas: 5, golpes: ['Armlock', 'berimbolo'] });
  assert.equal(note, 'passagem');
});

test('nenhuma atividade nem golpe some da lista', () => {
  assert.deepEqual([...ATIVIDADES].sort(), ['Alongamento', 'Bike', 'Caminhada', 'Corrida', 'Futebol', 'Jiu-jitsu', 'Natação', 'Yoga']);
  assert.equal(GOLPES.length, 14);
});

test('a ficha da correção volta com tudo o que estava anotado', () => {
  const feita = montaAtividade(ficha({ atividade: 'Jiu-jitsu', minutos: 90, kimono: false, rolas: 5, golpes: ['Armlock'], outrosGolpes: 'berimbolo, gogoplata', nota: 'passagem' }), 'a4', AGORA);
  const { sid, dia, ...resto } = fichaDaAtividade(feita);
  assert.deepEqual([sid, dia], ['a4', '2026-10-24']);
  assert.deepEqual(resto, { atividade: 'Jiu-jitsu', minutos: 90, nota: 'passagem', kimono: false, rolas: 5, golpes: ['Armlock'], outrosGolpes: 'berimbolo, gogoplata' });
  const { id, kind, wid, startedAt, closedAt, ...anotado } = feita;
  assert.deepEqual(dadosDaFicha(fichaDaAtividade(feita)), anotado, 'salvar sem mudar nada não muda nada');
});

test('atividade antiga sem tempo nem ficha continua sem tempo ao corrigir', () => {
  const { minutos, nota, golpes } = fichaDaAtividade({ id: 'a5', name: 'Futebol', startedAt: AGORA, minutes: null, note: null, details: null });
  assert.deepEqual([minutos, nota, golpes], [null, '', []]);
});

test('motivo desconhecido aparece como foi guardado', () => {
  assert.deepEqual(['sono', 'antigo'].map(nomeDoMotivo), ['dormi mal', 'antigo']);
});

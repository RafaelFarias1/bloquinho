import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ehJiuJitsu, montaAtividade, nomeDoMotivo } from '../../app/nucleo/atividades.js';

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

test('motivo desconhecido aparece como foi guardado', () => {
  assert.deepEqual(['sono', 'antigo'].map(nomeDoMotivo), ['dormi mal', 'antigo']);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cargaDaSerie, montaRegistro, repsProvaveis } from '../../app/nucleo/registro.js';
import { configuracao } from '../../app/nucleo/tecnicas.js';
import { exercicio } from '../apoio/caderno.js';

const agora = new Date(2026, 9, 24, 19, 30).getTime();
const monta = (feito, serie) => montaRegistro({ id: 'r', agora, sid: 's', exercicio: feito, serie: { wid: 'peito', eid: 'supino', ...serie } });

test('séries normais guardam a carga de cada série, e vale a da primeira', () => {
  const registro = monta(exercicio(), { load: 45, loads: [40, 45, 45], reps: [10, 10, 10] });
  assert.deepEqual([registro.load, registro.loads, registro.total, registro.verdict, registro.next], [40, [40, 45, 45], 30, 'up', 42]);
  assert.deepEqual([registro.day, registro.wid, registro.sid, registro.eid, registro.name], ['2026-10-24', 'peito', 's', 'supino', 'Supino']);
  assert.deepEqual(registro.cfg, configuracao(exercicio()));
});

test('blocos guardam uma carga só', () => {
  const registro = monta(exercicio('muscle'), { load: 40, reps: [4, 4, 2] });
  assert.deepEqual([registro.load, 'loads' in registro, registro.failBlock], [40, false, 3]);
});

test('cardio guarda minutos e distância, sem carga nem reps', () => {
  const registro = monta(exercicio('time'), { load: null, minutes: 25, km: 3.2, reps: [] });
  assert.deepEqual([registro.total, registro.km, registro.load, registro.reps], [25, 3.2, null, []]);
  assert.equal('km' in monta(exercicio('time'), { minutes: 25, km: null, reps: [] }), false);
});

test('sem nenhuma série feita não tem carga', () => {
  assert.equal(cargaDaSerie(configuracao(exercicio()), { load: 40, loads: [] }), null);
});

test('até a falha, as reps prováveis vêm da vez passada', () => {
  assert.equal(repsProvaveis({ reps: [12, 7] }, [], 1), 7);
  assert.deepEqual([repsProvaveis(undefined, [], 0), repsProvaveis(undefined, [10], 1), repsProvaveis(undefined, [2], 1)], [10, 7, 1]);
});

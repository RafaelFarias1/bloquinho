import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cargasDaProximaVez } from '../../app/nucleo/proxima-vez.js';
import { registro } from '../apoio/caderno.js';

test('separa o que sobe, o que fica e o que baixa', () => {
  const { sobem, ficam, baixam } = cargasDaProximaVez([
    registro({ name: 'Supino', load: 40, next: 42 }), registro({ name: 'Rosca', load: 10, next: 10 }), registro({ name: '', load: 50, next: 45 }),
  ]);
  assert.deepEqual(sobem, [{ nome: 'Supino', de: 40, para: 42 }]);
  assert.deepEqual(ficam, [{ nome: 'Rosca', de: 10, para: 10 }]);
  assert.deepEqual(baixam, [{ nome: 'Exercício', de: 50, para: 45 }]);
});

test('cardio e exercício sem peso não entram, e sem sugestão o peso fica', () => {
  const { sobem, ficam, baixam } = cargasDaProximaVez([registro({ tech: 'time', reps: [], total: 20 }), registro({ load: null, next: null }), registro({ load: 20, next: null })]);
  assert.deepEqual([sobem.length, ficam.length, baixam.length], [0, 1, 0]);
});

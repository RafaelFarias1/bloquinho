import assert from 'node:assert/strict';
import { test } from 'node:test';
import { osQueEsperam, osQueSePerdem } from '../../app/nucleo/ajustes-que-esperam.js';

test('ao sair da conta, a dieta e os hábitos se separam dos outros ajustes', () => {
  const esperam = { dieta: { cafe: {} }, segueDieta: { valor: true, quando: 1 }, habitos: { h1: { criado: 1 } }, habitosLigados: { valor: false, quando: 1 } };
  const ajustes = { theme: 'dark', seeded: true, ...esperam };
  assert.deepEqual([osQueEsperam(ajustes), osQueSePerdem(ajustes)], [esperam, { theme: 'dark' }]);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diasDaSemana, domingoDe, folhaDoMes, mudaMes, semanaDe, semanasEntre, somaSemanas } from '../../app/nucleo/calendario.js';
import { chaveDoDia } from '../../app/nucleo/datas.js';

test('a semana vai de domingo a sábado, também na virada do mês', () => {
  const semana = semanaDe(new Date(2026, 9, 28, 23, 59).getTime()).map(chaveDoDia);
  assert.deepEqual([semana.length, semana[0], semana[6]], [7, '2026-10-25', '2026-10-31']);
  assert.deepEqual(diasDaSemana('2026-10-25'), semana, 'os mesmos dias, a partir do domingo');
  assert.equal(chaveDoDia(semanaDe(new Date(2026, 9, 25, 0, 1).getTime())[0]), '2026-10-25', 'no domingo a semana é a dele');
});

test('a folha do mês tem os dias certos e os quadradinhos vazios do começo', () => {
  const outubro = folhaDoMes('2026-10');
  assert.deepEqual([outubro.vazios, outubro.dias.length, outubro.dias[0], outubro.dias.at(-1)], [4, 31, '2026-10-01', '2026-10-31']);
  assert.equal(folhaDoMes('2028-02').dias.length, 29);
});

test('mudar de mês atravessa o ano', () => {
  assert.deepEqual([mudaMes('2026-12', 1), mudaMes('2026-01', -1)], ['2027-01', '2025-12']);
});

test('as semanas se contam de domingo a domingo, também na virada do ano', () => {
  assert.equal(domingoDe(new Date(2027, 0, 2, 23, 59).getTime()), '2026-12-27');
  assert.deepEqual([somaSemanas('2026-12-27', 1), somaSemanas('2027-01-03', -2)], ['2027-01-03', '2026-12-20']);
  assert.equal(semanasEntre('2026-12-20', '2027-01-10'), 3);
});

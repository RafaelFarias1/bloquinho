// A meta com prazo mudada em dois aparelhos ou em duas abas. Ela tem id: a que acabou ou foi trocada não volta.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { juntaAjustes } from '../../app/dados/juncao.js';
import { montaMeta } from '../../app/nucleo/meta-com-prazo.js';

const nova = (id, mudancas = {}) => ({ ...montaMeta({ id, tipo: 'forte', semanas: 12, criadaEm: '2026-10-25' }), ...mudancas });
const junta = (daqui, antes, daConta) => juntaAjustes({ metaComPrazo: daqui }, { metaComPrazo: daConta }, JSON.stringify({ metaComPrazo: antes })).metaComPrazo;
const BATIDA = { semana: '2027-01-10', vista: true, treinos: 36 };

test('na mesma meta, o tipo mudado aqui e o prazo mudado lá ficam os dois', () => {
  assert.deepEqual(junta(nova('a', { tipo: 'secar' }), nova('a'), nova('a', { semanas: 26 })), nova('a', { tipo: 'secar', semanas: 26 }));
  assert.deepEqual(junta(nova('a', { tipo: 'secar' }), nova('a'), nova('a', { batida: BATIDA })), nova('a', { tipo: 'secar', batida: BATIDA }));
});

test('a meta nova vem inteira, sem pedaço da antiga', () => {
  const antiga = nova('a'), batida = nova('a', { batida: BATIDA, semData: true });
  assert.deepEqual(junta(nova('b', { semanas: 4 }), antiga, batida), nova('b', { semanas: 4 }), 'criada aqui');
  assert.deepEqual(junta(antiga, antiga, nova('b', { semanas: 4 })), nova('b', { semanas: 4 }), 'criada lá');
});

test('a encerrada some dos dois, mesmo que o outro tenha mudado algo nela sem internet', () => {
  assert.equal(junta(null, nova('a'), nova('a', { semData: true })), null, 'encerrada aqui');
  assert.equal(junta(nova('a', { semData: true }), nova('a'), null), null, 'encerrada lá');
  assert.deepEqual(junta(nova('a', { semData: true }), nova('a'), nova('b')), nova('b'), 'trocada lá');
  assert.deepEqual(junta(nova('b'), null, null), nova('b'), 'uma nova depois de encerrar fica');
});

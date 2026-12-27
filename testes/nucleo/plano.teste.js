import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planoDeHoje, precisaPreparar } from '../../app/nucleo/plano.js';
import { configuracao } from '../../app/nucleo/tecnicas.js';
import { caderno, exercicio, registro } from '../apoio/caderno.js';

const plano = (atual, ultimo) => planoDeHoje(caderno({ logs: ultimo ? [registro(ultimo)] : [] }), atual);
const texto = ({ antes, hoje }) => (hoje ? `${antes} ${hoje}` : antes);
const doJeito = (tech) => ({ tech, cfg: configuracao(exercicio(tech)) });

test('na primeira vez não sugere carga', () => {
  assert.deepEqual(plano(exercicio()), { carga: null, antes: 'Primeira vez: escolhe uma carga que dá pra fazer 10 reps com 1 ou 2 de sobra.', hoje: null });
});

test('trocou musculação por cardio: é a primeira vez desse jeito', () => {
  assert.equal(texto(plano(exercicio('time'), {})), 'Primeira vez desse jeito: vai no seu ritmo, a meta é 20 min.');
});

test('subiu, baixou e manteve', () => {
  const subiu = plano(exercicio(), { verdict: 'up', next: 42 });
  assert.equal(subiu.carga, 42);
  assert.equal(texto(subiu), 'Em 20/10 você fechou tudo com 40 kg. Hoje: 42 kg.');
  const baixou = plano(exercicio(), { verdict: 'down', next: 36 });
  assert.equal(baixou.carga, 36);
  assert.equal(texto(baixou), 'Em 20/10 ficou pesado com 40 kg. Hoje: uns 36 kg.');
  const manteve = plano(exercicio(), { verdict: 'keep', reps: [10, 9, 8] });
  assert.equal(manteve.carga, 40);
  assert.equal(texto(manteve), 'Em 20/10: 10·9·8 reps com 40 kg. Hoje: mesma carga, tenta fechar 3 × 10.');
});

test('sem carga anotada', () => {
  assert.equal(texto(plano(exercicio(), { load: null, next: null })), 'Em 20/10 você fechou tudo. Hoje: tenta umas reps a mais.');
  assert.equal(texto(plano(exercicio(), { load: null, next: null, verdict: 'down' })), 'Em 20/10 ficou pesado. Hoje: vai com calma.');
});

test('blocos, rest-pause e cardio', () => {
  assert.equal(texto(plano(exercicio('muscle'), { ...doJeito('muscle'), verdict: 'keep', failBlock: 4 })), 'Em 20/10 você falhou no 4º bloco com 40 kg. Hoje: mesma carga, tenta passar do 4º.');
  assert.equal(texto(plano(exercicio('restpause'), { ...doJeito('restpause'), verdict: 'keep', total: 18 })), 'Em 20/10: 18 reps com 40 kg. Hoje: mesma carga, tenta 19 ou mais.');
  const cardio = { ...doJeito('time'), load: null, reps: [], total: 15, km: 2 };
  assert.equal(texto(plano(exercicio('time'), { ...cardio, verdict: 'keep' })), 'Em 20/10: 15 min · 2 km. Hoje: tenta chegar nos 20 min.');
  assert.equal(texto(plano(exercicio('time'), { ...cardio, verdict: 'up' })), 'Em 20/10: 15 min · 2 km. Hoje: mantém a meta e tenta ir mais longe.');
});

test('o preparo só aparece na primeira vez e no cardio', () => {
  const prepara = (atual, ...ultimos) => precisaPreparar(caderno({ logs: ultimos.map(registro) }), atual);
  assert.equal(prepara(exercicio()), true);
  assert.equal(prepara(exercicio(), {}), false);
  assert.equal(prepara(exercicio(), { load: null, next: null }), false, 'exercício sem peso também já foi feito');
  assert.equal(prepara(exercicio('time'), { ...doJeito('time'), total: 20, reps: [] }), true);
  assert.equal(prepara(exercicio(), { ...doJeito('time'), total: 20, reps: [] }), true, 'primeira vez desse jeito');
});

// O treino leve por todas as contas: metade das séries, sem falha, sem mudar o peso e fora das comparações.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparaRodada, ficouAbaixo, resultadoDe } from '../../app/nucleo/comparacao.js';
import { pontosDoGrafico } from '../../app/nucleo/historico.js';
import { planoDeHoje } from '../../app/nucleo/plano.js';
import { avalia } from '../../app/nucleo/progressao.js';
import { cargasDaProximaVez } from '../../app/nucleo/proxima-vez.js';
import { montaRegistro } from '../../app/nucleo/registro.js';
import { configuracao, ehLeve } from '../../app/nucleo/tecnicas.js';
import { registroAnterior, ultimoRegistro } from '../../app/nucleo/treinos.js';
import { explicaVeredito } from '../../app/nucleo/veredito.js';
import { caderno, exercicio, registro, rodada } from '../apoio/caderno.js';

const DIA = 864e5, comeco = rodada().startedAt;
const LEVE = configuracao(exercicio(), true);
const normal = rodada({ closedAt: 1 }), leve = rodada({ id: 'leve', startedAt: comeco + 7 * DIA, closedAt: 1 }), depois = rodada({ id: 'depois', startedAt: comeco + 14 * DIA, closedAt: 1 });
const antes = registro({ load: 40, next: 42 });
const noLeve = registro({ id: 'r2', sid: 'leve', ts: leve.startedAt, cfg: LEVE, load: 42, reps: [5, 5], verdict: 'keep', next: 42 });
const noDepois = registro({ id: 'r3', sid: 'depois', ts: depois.startedAt, load: 44 });
const meu = (logs) => caderno({ sessions: [normal, leve, depois], logs });

test('metade das séries e dos blocos, para cima, e o cardio igual', () => {
  const series = (tech, blocks) => configuracao(exercicio(tech, { blocks }), true).blocks;
  assert.deepEqual([series('normal', 3), series('normal', 5), series('normal', 4), series('normal', 1)], [2, 3, 2, 1]);
  assert.deepEqual([series('muscle', 6), series('cluster', 5), series('restpause', 3)], [3, 3, 2]);
  assert.deepEqual([configuracao(exercicio('time'), true).goal, series('time', 1)], [20, 1]);
  assert.equal(configuracao(exercicio()).blocks, 3);
});

test('não conta como falha nem muda o peso, por pior ou melhor que seja', () => {
  for (const reps of [[2, 1], [20, 20]]) assert.deepEqual([avalia(LEVE, reps, 40).verdict, avalia(LEVE, reps, 40).next], ['keep', 40]);
  assert.match(explicaVeredito(LEVE, avalia(LEVE, [2, 1], 40), [2, 1]).texto, /não muda o peso/);
});

test('o registro lembra que foi leve', () => {
  const serie = { wid: 'peito', loads: [40, 40], reps: [10, 10] };
  const monta = (qual) => montaRegistro({ id: 'x', agora: comeco, sid: 's', exercicio: exercicio(), serie: { ...serie, leve: qual } });
  assert.deepEqual([monta(true), monta(false)].map((feito) => [ehLeve(feito), feito.cfg.blocks]), [[true, 2], [false, 3]]);
  assert.equal('leve' in monta(undefined).cfg, false, 'o registro normal continua como sempre foi');
});

test('o peso sugerido vem do último normal, no treino leve e depois dele', () => {
  const comLeve = meu([antes, noLeve]);
  assert.equal(ultimoRegistro(comLeve, 'supino'), antes);
  assert.equal(planoDeHoje(comLeve, exercicio()).carga, 42);
  assert.deepEqual(planoDeHoje(comLeve, exercicio(), true), { ...planoDeHoje(comLeve, exercicio()), hoje: 'Hoje é leve: metade das séries com 42 kg.' });
  assert.equal(planoDeHoje(meu([]), exercicio(), true).hoje, null, 'na primeira vez continua escolhendo a carga');
});

test('o normal se compara com o último normal, e o leve com ninguém', () => {
  const tudo = meu([antes, noLeve, noDepois]), [treino] = tudo.workouts;
  assert.deepEqual([comparaRodada(tudo, treino, depois).parte, comparaRodada(tudo, treino, depois).quandoAntes], [0.1, normal.startedAt]);
  assert.equal(comparaRodada(tudo, treino, leve).parte, null);
  assert.equal(registroAnterior(tudo.logs, noDepois), antes);
  assert.equal(registroAnterior(tudo.logs, noLeve), undefined);
});

test('o treino leve nunca fica abaixo, nem pela metade, e no calendário é igual', () => {
  const doisExercicios = caderno({ workouts: [{ id: 'peito', exercises: [exercicio(), exercicio('normal', { id: 'rosca' })] }], sessions: [normal, leve], logs: [antes, noLeve] });
  assert.equal(ficouAbaixo(doisExercicios, doisExercicios.workouts[0], leve), false);
  assert.equal(resultadoDe(doisExercicios, leve), 'keep');
  assert.equal(resultadoDe(doisExercicios, { ...leve, below: true }), 'keep');
});

test('fica fora do gráfico e do peso da próxima vez', () => {
  assert.deepEqual(pontosDoGrafico([antes, noLeve, noDepois], false).pontos.map(({ valor }) => valor), [40, 44]);
  assert.deepEqual(cargasDaProximaVez([noLeve]), { sobem: [], ficam: [], baixam: [] });
});

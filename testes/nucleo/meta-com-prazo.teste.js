// A meta com prazo: as anilhas, o começo, o fim do prazo e os números da meta batida.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { somaSemanas } from '../../app/nucleo/calendario.js';
import { metasComNova } from '../../app/nucleo/fogo.js';
import {
  apagarTiraAnilha, ateQuando, comecoDaNova, faltaVerABatida, mesDoFim, metaDe, montaMeta, nomeDoPrazo, nomeDoTipo, prazoAcabou, prazosQueCabem, resumoDaBatida, semanaPosAnilha,
} from '../../app/nucleo/meta-com-prazo.js';
import { AGORA, ESTA_SEMANA, junta, semanas, treinoEm } from '../apoio/semanas.js';

const ha = (quantas) => somaSemanas(ESTA_SEMANA, -quantas);
const guarda = (mudancas = {}) => ({ ...montaMeta({ id: 'm1', tipo: 'forte', semanas: 4, criadaEm: ESTA_SEMANA }), ...mudancas });
/** Uma meta criada há tantas semanas. */
const comMeta = (quantos, atras, mudancas = {}) => semanas(quantos, { metaComPrazo: guarda({ criadaEm: ha(atras), desde: ha(atras), ...mudancas }) });
const olha = (meu, ...campos) => campos.map((campo) => metaDe(meu, AGORA)[campo]);

test('sem meta não tem nada, também depois de encerrar', () => {
  assert.equal(metaDe(semanas([3]), AGORA), null);
  assert.equal(metaDe(semanas([3], { metaComPrazo: null }), AGORA), null);
  assert.equal(prazoAcabou(semanas([3]), AGORA), false);
});

test('cada semana batida põe uma anilha, e nenhuma sai quando o fogo apaga', () => {
  assert.deepEqual(olha(comMeta([3, 3, 3, 1, 2], 3, { semanas: 12 }), 'anilhas', 'treinos', 'total'), [2, 9, 36], 'as de antes da meta não contam');
  assert.deepEqual(olha(comMeta([3, 0, 0, 3, 3], 4, { semanas: 12 }), 'anilhas'), [3]);
});

test('se a semana da escolha já estava batida, a primeira anilha entra na hora', () => {
  assert.deepEqual(olha(comMeta([3, 3], 0), 'anilhas', 'comeco'), [1, ESTA_SEMANA]);
});

test('a semana da escolha não conta contra a pessoa: sem ser batida, o prazo começa no domingo seguinte', () => {
  assert.deepEqual(olha(comMeta([2, 0], 0), 'comeco'), [ESTA_SEMANA], 'enquanto não acaba, ainda pode contar');
  const passou = comMeta([2, 3, 1], 2);
  assert.deepEqual(olha(passou, 'comeco', 'anilhas', 'treinos'), [ha(1), 1, 4]);
  assert.deepEqual(olha(comMeta([2, 1, 1], 2), 'comeco'), [ha(1)], 'só a primeira tem essa folga');
  const marcada = comMeta([3, 1, 3, 0], 3, { criadaEm: ha(3), desde: ha(2) });
  assert.deepEqual(olha(marcada, 'comeco', 'anilhas'), [ha(2), 1], 'a barra que já começa num domingo certo não anda');
});

test('o mês do fim é o do último sábado do prazo', () => {
  assert.equal(mesDoFim('2026-10-04', 4), 'outubro');
  assert.equal(mesDoFim('2026-10-11', 4), 'novembro');
  assert.equal(mesDoFim('2026-12-27', 12), 'março');
  assert.equal(ateQuando({ comeco: '2026-12-27', semanas: 12, semData: false }), 'até março');
  assert.equal(ateQuando({ comeco: '2026-12-27', semanas: 12, semData: true }), 'até encher a barra');
  assert.deepEqual([4, 8, 12, 26].map(nomeDoPrazo), ['1 mês', '2 meses', '3 meses', '6 meses']);
  assert.deepEqual(['forte', 'corpo', 'secar', 'energia'].map(nomeDoTipo), ['Ficar forte', 'Ganhar corpo', 'Secar', 'Ter energia']);
});

test('o total usa os treinos por semana de agora, e some sem data ou quando a pessoa passa dele', () => {
  const meu = comMeta([3, 3, 2], 2);
  assert.deepEqual(olha(meu, 'treinos', 'total'), [8, 12]);
  meu.settings.metas = metasComNova(meu, 5, AGORA);
  assert.deepEqual(olha(meu, 'anilhas', 'treinos', 'total'), [2, 8, 20], 'as anilhas das semanas passadas ficam');
  assert.deepEqual(olha(comMeta([5, 5, 2], 2), 'treinos', 'total'), [12, 12]);
  assert.deepEqual(olha(comMeta([5, 5, 3], 2), 'treinos', 'total'), [13, null]);
  assert.deepEqual(olha(comMeta([3, 3], 1, { semData: true }), 'total'), [null]);
});

test('o prazo acaba no domingo, se a barra está incompleta e a pessoa ainda não viu', () => {
  assert.equal(prazoAcabou(comMeta([3, 1, 3, 3, 0], 4), AGORA), true);
  assert.equal(prazoAcabou(comMeta([3, 1, 3, 3], 3), AGORA), false, 'a última semana ainda não acabou');
  assert.equal(prazoAcabou(comMeta([1, 3, 3, 3, 0], 4), AGORA), false, 'a primeira não contou, então falta uma');
  assert.equal(prazoAcabou(comMeta([3, 1, 3, 3, 0], 4, { semData: true }), AGORA), false);
  assert.equal(prazoAcabou(comMeta([3, 3, 3, 3, 0], 4), AGORA), false, 'encheu');
  const meu = comMeta([3, 1, 3, 3, 0], 4), aberto = treinoEm(ha(1), 6, 'aberto', { closedAt: null });
  assert.equal(prazoAcabou({ ...meu, sessions: [...meu.sessions, aberto.sessao] }, AGORA), false, 'o treino de sábado ainda aberto espera');
});

test('quem continua até encher ganha as anilhas das semanas depois do prazo', () => {
  assert.deepEqual(olha(comMeta([3, 1, 3, 3, 0, 1], 5, { semData: true }), 'anilhas'), [3]);
  assert.deepEqual(olha(comMeta([3, 1, 3, 3, 0, 3], 5, { semData: true }), 'anilhas'), [4]);
  assert.deepEqual(olha(comMeta([3, 3, 3, 3, 3, 3], 5, { semData: true }), 'anilhas'), [4], 'nunca passa do tamanho da barra');
});

test('só cabem os prazos que não acabaram e têm mais semanas do que as anilhas', () => {
  const cabem = (meu) => prazosQueCabem(metaDe(meu, AGORA), AGORA).map(([quantas]) => quantas);
  assert.deepEqual(cabem(comMeta([3, 3], 1)), [4, 8, 12, 26]);
  assert.deepEqual(cabem(comMeta([3, 1, 1, 1, 0], 4, { semanas: 12 })), [8, 12, 26], 'o de 1 mês já acabou');
  assert.deepEqual(cabem(comMeta([3, 3, 3, 3], 3, { semanas: 12 })), [8, 12, 26], 'quatro anilhas já enchem o de 1 mês');
  assert.deepEqual(cabem(comMeta([3, ...Array(27).fill(0)], 27, { semanas: 26, semData: true })), []);
});

test('a barra cheia guarda os números até a semana que a encheu', () => {
  assert.equal(resumoDaBatida(comMeta([3, 3, 3, 2], 3), AGORA), null, 'ainda falta uma');
  const meu = comMeta([3, 3, 1, 3, 3, 3, 3, 2], 5, { semData: true });
  meu.logs.forEach((log, i) => { log.load = 40 + i; });
  const resumo = resumoDaBatida(meu, AGORA);
  assert.deepEqual(resumo, { semana: ha(1), vista: false, durou: 4, treinos: 12, maiorFogo: 4, exercicio: { nome: 'Supino', de: 47, para: 58 } });
  meu.settings.metaComPrazo.batida = resumo;
  assert.equal(resumoDaBatida(meu, AGORA), null, 'uma vez só');
  assert.equal(faltaVerABatida(meu), true);
  assert.deepEqual(olha({ ...meu, logs: [], sessions: [] }, 'anilhas'), [4], 'continua batida, mesmo que um treino seja apagado');
  assert.equal(prazoAcabou({ ...meu, logs: [], sessions: [] }, AGORA), false);
});

test('durou conta desde o começo da meta, mesmo sem treino nenhum nas primeiras semanas', () => {
  const durou = (quantos, atras) => resumoDaBatida(comMeta(quantos, atras), AGORA).durou;
  assert.equal(durou([3, 3, 3, 3], 9), 9, 'sem treino antes da meta');
  assert.equal(durou([1, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3], 9), 9, 'com treino antes da meta');
  assert.equal(durou([3, 3, 3, 3], 3), 4, 'sem semana parada');
});

test('o exercício é o de musculação que mais subiu em porcentagem, sem os treinos leves', () => {
  const treinos = [3, 2, 1, 0].flatMap((atras) => [0, 1, 2].map((dia) => treinoEm(ha(atras), dia, `t${atras}-${dia}`)));
  const poe = (muda) => {
    const meu = junta(treinos.map(({ sessao, log }) => ({ sessao, log: { ...log } })), { metaComPrazo: guarda({ criadaEm: ha(3), desde: ha(3) }) });
    meu.logs.forEach(muda);
    return resumoDaBatida(meu, AGORA).exercicio;
  };
  const dois = (log, i) => Object.assign(log, i % 2 ? { eid: 'agacho', name: 'Agachamento', load: 100 + i } : { load: 20 + i });
  assert.deepEqual(poe(dois), { nome: 'Supino', de: 20, para: 30 }, '10 kg em 20 é mais do que 10 em 100');
  assert.deepEqual(poe((log, i) => { dois(log, i); if (i === 10) log.cfg = { ...log.cfg, leve: true }; }), { nome: 'Supino', de: 20, para: 28 });
  assert.equal(poe((log, i) => { log.load = 60 - i; }), null, 'nenhum peso subiu');
  assert.equal(poe((log) => { log.load = null; }), null, 'sem peso anotado');
});

test('a festa é da anilha só na semana que pôs uma', () => {
  assert.equal(semanaPosAnilha(semanas([3]), ESTA_SEMANA, AGORA), false, 'sem meta');
  assert.equal(semanaPosAnilha(comMeta([3, 3], 1), ESTA_SEMANA, AGORA), true);
  assert.equal(semanaPosAnilha(comMeta([3], 0, { desde: somaSemanas(ESTA_SEMANA, 1) }), ESTA_SEMANA, AGORA), false, 'a barra só começa no domingo');
  const batida = (semana) => comMeta([3, 3, 3, 3, 3], 4, { batida: { semana, vista: true } });
  assert.deepEqual([ESTA_SEMANA, ha(1)].map((semana) => semanaPosAnilha(batida(semana), ESTA_SEMANA, AGORA)), [true, false]);
});

test('a semana que encheu uma barra não conta na nova', () => {
  assert.equal(comecoDaNova(semanas([3]), AGORA), ESTA_SEMANA);
  assert.equal(comecoDaNova(semanas([3], { semanaDaMetaBatida: ESTA_SEMANA }), AGORA), somaSemanas(ESTA_SEMANA, 1));
  assert.equal(comecoDaNova(semanas([3], { semanaDaMetaBatida: ha(1) }), AGORA), ESTA_SEMANA);
  assert.equal(comecoDaNova(semanas([3], { semanaDaMetaBatida: ha(5) }), AGORA), ESTA_SEMANA, 'quem só escolhe depois conta desde esta semana');
});

test('apagar um treino diz se tira uma anilha', () => {
  const meu = comMeta([3, 3, 4, 1], 2);
  assert.deepEqual(['r-s0-0', 'r-s1-0', 'r-s2-0', 'r-s3-0'].map((id) => apagarTiraAnilha(meu, id, AGORA)), [false, true, false, false]);
  assert.equal(apagarTiraAnilha(semanas([3, 3]), 'r-s0-0', AGORA), false);
  assert.equal(apagarTiraAnilha(comMeta([3, 3, 3, 3], 3, { batida: { semana: ESTA_SEMANA, vista: true } }), 'r-s0-0', AGORA), false, 'a batida continua batida');
});

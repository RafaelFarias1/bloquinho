// O fogo: semanas seguidas com a meta batida, de domingo a sábado.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  faltaParaCrescer, fogoDe, metaDaSemana, metaEscolhida, metasComNova, mudancaAoApagar, semanaParaFestejar, tamanhoDoFogo, temFogoApagadoParaVer,
} from '../../app/nucleo/fogo.js';
import { AGORA, ESTA_SEMANA, junta, semanas, treinoEm } from '../apoio/semanas.js';

const SEMANA = 7 * 864e5;
const comMetas = (meu, metas) => ({ ...meu, settings: { ...meu.settings, metas } });

test('conta as semanas seguidas, e a atual só entra quando bate a meta', () => {
  assert.deepEqual(fogoDe(semanas([3, 3, 2]), AGORA), { semanas: 2, passadas: 2, recorde: 2, treinos: 2, meta: 3, apagouEm: null });
  assert.equal(fogoDe(semanas([3, 3, 3]), AGORA).semanas, 3);
  assert.equal(fogoDe(semanas([3, 3, 0]), AGORA).semanas, 2, 'a semana atual nunca apaga');
});

test('a semana que acaba sem a meta apaga o fogo no domingo, e o recorde fica', () => {
  const meu = semanas([3, 3, 2]), sabado = new Date(2026, 9, 31, 23, 59).getTime(), domingo = new Date(2026, 10, 1, 0, 1).getTime();
  assert.equal(fogoDe(meu, sabado).semanas, 2);
  assert.deepEqual(fogoDe(meu, domingo), { semanas: 0, passadas: 0, recorde: 2, treinos: 0, meta: 3, apagouEm: ESTA_SEMANA });
  assert.equal(fogoDe(semanas([]), AGORA).apagouEm, null, 'quem nunca teve fogo não tem fogo apagado');
  assert.deepEqual([fogoDe(semanas([3, 3, 3, 3, 1, 3, 0]), AGORA)].map(({ semanas: agora, recorde }) => [agora, recorde]), [[1, 4]]);
});

test('só vale treino encerrado com musculação, e dois no mesmo dia valem dois', () => {
  const feito = treinoEm(ESTA_SEMANA, 1, 'a'), noMesmoDia = treinoEm(ESTA_SEMANA, 1, 'b');
  const naoVale = [treinoEm(ESTA_SEMANA, 2, 'cardio', { tech: 'time' }), treinoEm(ESTA_SEMANA, 2, 'jiu', { kind: 'free' }), treinoEm(ESTA_SEMANA, 2, 'aberto', { closedAt: null })];
  assert.equal(fogoDe(junta([feito, noMesmoDia, ...naoVale]), AGORA).treinos, 2);
});

test('o treino é do dia em que começou, mesmo que acabe depois da meia-noite de sábado', () => {
  const comeco = new Date(2026, 9, 31, 23, 30).getTime(), tarde = { sessao: { ...treinoEm(ESTA_SEMANA, 6, 'c').sessao, startedAt: comeco, closedAt: comeco + 36e5 }, log: treinoEm(ESTA_SEMANA, 6, 'c').log };
  const meu = junta([treinoEm(ESTA_SEMANA, 1, 'a'), treinoEm(ESTA_SEMANA, 2, 'b'), tarde]);
  assert.equal(fogoDe(meu, comeco + 36e5).semanas, 1);
});

test('o fogo cresce com 1, 4, 8, 12, 26 e 52 semanas', () => {
  assert.deepEqual([0, 1, 3, 4, 7, 8, 11, 12, 25, 26, 51, 52, 90].map(tamanhoDoFogo), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
  assert.deepEqual([0, 1, 6, 26, 52].map(faltaParaCrescer), [1, 3, 2, 26, null]);
});

test('a meta começa em 3, e cada semana passada fica com a que tinha', () => {
  const meu = semanas([3, 3, 4], { metas: { [ESTA_SEMANA]: 5 } });
  assert.deepEqual([metaDaSemana(meu, '2026-10-18'), metaDaSemana(meu, ESTA_SEMANA), metaDaSemana(meu, '2026-11-08')], [3, 5, 5]);
  assert.equal(fogoDe(meu, AGORA).semanas, 2);
  assert.equal(fogoDe(comMetas(meu, { [ESTA_SEMANA]: 4 }), AGORA).semanas, 3);
});

test('subir a meta de uma semana já batida só vale no domingo', () => {
  const batida = semanas([3, 3]), depois = comMetas(batida, metasComNova(batida, 5, AGORA));
  assert.deepEqual([fogoDe(depois, AGORA).semanas, fogoDe(depois, AGORA).meta, metaEscolhida(depois, AGORA)], [2, 3, 5]);
  assert.equal(metaDaSemana(depois, '2026-11-01'), 5);
  const deVolta = comMetas(depois, metasComNova(depois, 2, AGORA));
  assert.deepEqual([metaEscolhida(deVolta, AGORA), fogoDe(deVolta, AGORA).meta], [2, 2], 'a que ia começar no domingo também muda');
});

test('baixar a meta com treinos suficientes conta na hora, e subir sem bater vale já', () => {
  const meu = semanas([3, 2]), menor = comMetas(meu, metasComNova(meu, 2, AGORA)), maior = comMetas(meu, metasComNova(meu, 4, AGORA));
  assert.deepEqual([fogoDe(meu, AGORA).semanas, fogoDe(menor, AGORA).semanas, fogoDe(maior, AGORA).meta], [1, 2, 4]);
  assert.deepEqual([0, 8].map((nova) => metasComNova(meu, nova, AGORA)[ESTA_SEMANA]), [1, 7], 'vai de 1 a 7');
});

test('a festa é do treino que bateu a meta, uma vez por semana', () => {
  const meu = semanas([3, 3]), ultimo = meu.sessions.at(-1);
  assert.equal(semanaParaFestejar(meu, ultimo), ESTA_SEMANA);
  assert.equal(semanaParaFestejar(semanas([3, 2]), semanas([3, 2]).sessions.at(-1)), null, 'ainda falta um');
  assert.equal(semanaParaFestejar(semanas([3, 4]), semanas([3, 4]).sessions.at(-1)), null, 'já estava batida');
  assert.equal(semanaParaFestejar({ ...meu, settings: { ...meu.settings, festaDoFogo: ESTA_SEMANA } }, ultimo), null, 'já teve festa');
  const baixou = semanas([3, 3], { metas: { [ESTA_SEMANA]: 2 } });
  assert.equal(semanaParaFestejar(baixou, baixou.sessions.at(-1)), null, 'baixou a meta: contou sem festa');
});

test('o fogo apagado aparece sozinho uma vez, e nunca para quem não teve fogo', () => {
  const apagado = semanas([3, 3, 1, 0]);
  assert.equal(temFogoApagadoParaVer(apagado, AGORA), true);
  assert.equal(temFogoApagadoParaVer({ ...apagado, settings: { ...apagado.settings, fogoApagado: '2026-10-18' } }, AGORA), false);
  assert.equal(temFogoApagadoParaVer({ ...apagado, settings: { ...apagado.settings, fogoApagado: '2026-09-06' } }, AGORA), true, 'viu o de outra vez');
  assert.equal(temFogoApagadoParaVer(semanas([1, 1, 0]), AGORA), false);
  assert.equal(temFogoApagadoParaVer(semanas([3, 3, 0]), AGORA), false);
});

test('um treino de sábado ainda aberto segura a tela do fogo apagado', () => {
  const meu = semanas([3, 3, 2, 0]), aberto = treinoEm('2026-10-18', 6, 'aberto', { closedAt: null });
  assert.equal(temFogoApagadoParaVer({ ...meu, sessions: [...meu.sessions, aberto.sessao], logs: [...meu.logs, aberto.log] }, AGORA), false);
});

test('apagar um registro diz o que muda no fogo ou no recorde', () => {
  const meu = semanas([3, 3, 3, 1, 3, 4, 1]);
  assert.deepEqual(mudancaAoApagar(meu, 'r-s4-0', AGORA), { oque: 'semanas', de: 2, para: 1 });
  assert.deepEqual(mudancaAoApagar(meu, 'r-s0-0', AGORA), { oque: 'recorde', de: 3, para: 2 });
  assert.equal(mudancaAoApagar(meu, 'r-s5-0', AGORA), null, 'nesta semana sobram três');
  assert.equal(fogoDe(meu, AGORA + SEMANA).recorde, 3);
});

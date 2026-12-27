// As mudanças nos treinos montados. Cada função muda o caderno e salva.
import { registrosDaRodada } from '../nucleo/rodadas.js';
import { exercicioDe, mudaFaixa, mudaNumero, mudaTecnica, novoExercicio, passoDoNumero, treinoDe, trocaDeLugar } from '../nucleo/treinos.js';
import { caderno, recebeDaOutraAba, salvaMudanca } from './caderno.js';
import { novoId } from './novo-id.js';

/** Mexeu no treino de exemplo, ele passa a ser da pessoa. */
function salvaTreino(treino) {
  if (treino?.example) treino.example = false;
  salvaMudanca();
}

export function criaTreino() {
  const treino = { id: novoId(), name: '', exercises: [novoExercicio(novoId(), '')] };
  caderno.workouts.push(treino);
  salvaMudanca();
  return treino;
}

export function daNomeAoTreino(wid, nome) {
  const treino = treinoDe(caderno, wid);
  if (!treino) return;
  treino.name = nome;
  salvaTreino(treino);
}

/** Tira o treino. As rodadas com algo anotado continuam no calendário. */
export function apagaTreino(wid) {
  caderno.workouts = caderno.workouts.filter((treino) => treino.id !== wid);
  caderno.sessions = caderno.sessions.filter((rodada) => rodada.wid !== wid || registrosDaRodada(caderno, rodada.id).length);
  salvaMudanca();
}

/** Treino criado e abandonado sem nada escrito não vira lixo no caderno. Diz se tirou. */
export function descartaSeVazio(wid) {
  recebeDaOutraAba(); // outra aba pode ter escrito nele
  const treino = treinoDe(caderno, wid);
  if (!treino || treino.name.trim() || treino.exercises.some((exercicio) => exercicio.name.trim())) return false;
  if (caderno.logs.some((registro) => registro.wid === wid)) return false;
  caderno.workouts = caderno.workouts.filter((outro) => outro !== treino);
  salvaMudanca();
  return true;
}

export function acrescentaExercicio(wid) {
  const treino = treinoDe(caderno, wid), exercicio = novoExercicio(novoId(), '');
  treino.exercises.push(exercicio);
  salvaTreino(treino);
  return exercicio;
}

export function daNomeAoExercicio(wid, eid, nome) {
  const exercicio = exercicioDe(caderno, wid, eid);
  if (!exercicio) return;
  exercicio.name = nome;
  salvaTreino(treinoDe(caderno, wid));
}

/** Diz se trocou: escolher a técnica que já estava não muda nada. */
export function trocaTecnica(wid, eid, tech) {
  const exercicio = exercicioDe(caderno, wid, eid);
  if (!exercicio || exercicio.tech === tech) return false;
  mudaTecnica(exercicio, tech);
  salvaTreino(treinoDe(caderno, wid));
  return true;
}

export function trocaFaixa(wid, eid, comFaixa) {
  const exercicio = exercicioDe(caderno, wid, eid);
  if (!exercicio || comFaixa === exercicio.goal > 0) return false;
  mudaFaixa(exercicio, comFaixa);
  salvaTreino(treinoDe(caderno, wid));
  return true;
}

/** Devolve o exercício com o número já dentro do limite. */
export function trocaNumero(wid, eid, campo, valor) {
  const exercicio = exercicioDe(caderno, wid, eid);
  if (!exercicio) return null;
  mudaNumero(exercicio, campo, valor);
  salvaTreino(treinoDe(caderno, wid));
  return exercicio;
}

/** Um toque no menos (-1) ou no mais (1). */
export function andaNumero(wid, eid, campo, sentido) {
  const exercicio = exercicioDe(caderno, wid, eid);
  return exercicio ? trocaNumero(wid, eid, campo, exercicio[campo] + passoDoNumero(exercicio, campo, sentido)) : null;
}

/** sentido: -1 sobe o exercício na lista, e 1 desce. */
export function moveExercicio(wid, eid, sentido) {
  const treino = treinoDe(caderno, wid);
  if (!trocaDeLugar(treino, eid, sentido)) return false;
  salvaTreino(treino);
  return true;
}

export function apagaExercicio(wid, eid) {
  const treino = treinoDe(caderno, wid);
  treino.exercises = treino.exercises.filter((exercicio) => exercicio.id !== eid);
  salvaTreino(treino);
}

// Qual treino a tela Hoje mostra em destaque, e o que já foi feito no dia.
import { mesmoDia } from './datas.js';
import { rodadaAberta, rodadasFeitas, ultimaAtividade } from './rodadas.js';

/** Os treinos da pessoa na ordem da lista. O de exemplo fica no fim. */
export const treinosNaOrdem = ({ workouts }) => [...workouts.filter(({ example }) => !example), ...workouts.filter(({ example }) => example)];

/** Quem ainda não montou treino nem anotou exercício. */
export const ehPrimeiroDia = ({ workouts, logs }) => !logs.length && workouts.every(({ example }) => example);

/** O último treino feito. vale(rodada) escolhe quais contam. */
const ultimaFeita = (caderno, vale) => rodadasFeitas(caderno).filter(vale)
  .reduce((ultima, rodada) => (!ultima || rodada.closedAt >= ultima.closedAt ? rodada : ultima), null);

/** Quem pode ficar em destaque: os da pessoa e, se ela não tem nenhum, o de exemplo. Treino vazio só se todos estão vazios. */
function candidatos({ workouts }) {
  const proprios = workouts.filter(({ example }) => !example), todos = proprios.length ? proprios : workouts;
  const comExercicio = todos.filter(({ exercises }) => exercises.length);
  return comExercicio.length ? comExercicio : todos;
}

/** O candidato que ficou aberto, se tem algum. Com mais de um, o que a pessoa mexeu por último. */
function treinoAberto(caderno) {
  const parada = (treino) => ultimaAtividade(caderno, rodadaAberta(caderno, treino.id));
  return candidatos(caderno).filter(({ id }) => rodadaAberta(caderno, id)).sort((a, b) => parada(b) - parada(a))[0] || null;
}

/** O que ficou aberto ou o que vem depois do último feito. Depois do último da lista, volta ao primeiro. */
export function treinoEmDestaque(caderno) {
  const aberto = treinoAberto(caderno);
  if (aberto) return aberto;
  const lista = candidatos(caderno), feita = ultimaFeita(caderno, ({ wid }) => lista.some(({ id }) => id === wid));
  return lista[(lista.findIndex(({ id }) => id === feita?.wid) + 1) % lista.length] || null;
}

/** A rodada encerrada hoje, até a meia-noite. Com um treino aberto não vale: a pessoa voltou a treinar. */
export function rodadaFeitaHoje(caderno, agora) {
  return treinoAberto(caderno) ? null : ultimaFeita(caderno, ({ closedAt }) => mesmoDia(closedAt, agora));
}

// Rodadas: cada vez que um treino é feito.
// Uma rodada começa quando a pessoa toca para fazer o treino. Fecha quando todos os exercícios
// foram anotados, quando a pessoa encerra ou depois de 6 horas parada.
// Atividades avulsas (kind: 'free') são rodadas sem treino, só para o calendário.
import { chaveDoDia } from './datas.js';
import { ehLeve } from './tecnicas.js';

export const ehAvulsa = (rodada) => rodada.kind === 'free';

export const rodadaDe = (caderno, sid) => caderno.sessions.find((rodada) => rodada.id === sid);
export const registrosDaRodada = (caderno, sid) => caderno.logs.filter((registro) => registro.sid === sid);
/** Basta um exercício leve para o treino inteiro ser leve. */
export const ehRodadaLeve = (caderno, sid) => registrosDaRodada(caderno, sid).some(ehLeve);
export const ultimaAtividade = (caderno, rodada) =>
  Math.max(rodada.startedAt, ...registrosDaRodada(caderno, rodada.id).map((registro) => registro.ts));

/** Todos os exercícios do treino têm registro nesta rodada. */
export const estaCompleta = (caderno, treino, rodada) => treino.exercises.length > 0
  && treino.exercises.every((exercicio) => caderno.logs.some((registro) => registro.sid === rodada.id && registro.eid === exercicio.id));

export const rodadaAberta = (caderno, wid) =>
  caderno.sessions.find((rodada) => rodada.wid === wid && !rodada.closedAt && !ehAvulsa(rodada));

/** As rodadas do treino com algo anotado, da mais velha para a mais nova. */
export const rodadasDoTreino = (caderno, wid) => caderno.sessions
  .filter((rodada) => rodada.wid === wid && registrosDaRodada(caderno, rodada.id).length)
  .sort((a, b) => a.startedAt - b.startedAt);

/** Os treinos encerrados com pelo menos um exercício anotado. */
export function rodadasFeitas(caderno) {
  const comRegistro = new Set(caderno.logs.map((registro) => registro.sid));
  return caderno.sessions.filter((rodada) => rodada.closedAt && !ehAvulsa(rodada) && comRegistro.has(rodada.id));
}

/** O último registro de cada exercício, na ordem em que apareceram. */
export const ultimosPorExercicio = (registros) => [...new Map(registros.map((registro) => [registro.eid, registro])).values()];

export const exerciciosFeitos = (caderno, sid) => new Set(registrosDaRodada(caderno, sid).map((registro) => registro.eid)).size;

/** Os dias com treino, cada um com as suas rodadas: Map de '2026-10-24' para a lista. */
export function diasTreinados(caderno) {
  const comRegistro = new Set(caderno.logs.map((registro) => registro.sid)), dias = new Map();
  for (const rodada of caderno.sessions) {
    if (!ehAvulsa(rodada) && !comRegistro.has(rodada.id)) continue;
    const chave = chaveDoDia(rodada.startedAt);
    if (!dias.has(chave)) dias.set(chave, []);
    dias.get(chave).push(rodada);
  }
  for (const rodadas of dias.values()) rodadas.sort((a, b) => a.startedAt - b.startedAt);
  return dias;
}

/** O próximo exercício que falta, a partir do último anotado. Os pulados voltam no fim. Sem rodada, é o primeiro da lista. */
export function proximoExercicio(caderno, treino, rodada) {
  const registros = rodada ? registrosDaRodada(caderno, rodada.id) : [], feitos = new Set(registros.map(({ eid }) => eid));
  const depois = treino.exercises.findIndex(({ id }) => id === registros.at(-1)?.eid) + 1;
  return [...treino.exercises.slice(depois), ...treino.exercises.slice(0, depois)].find(({ id }) => !feitos.has(id)) || null;
}

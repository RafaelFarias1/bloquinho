// Fecha e arruma as rodadas do caderno.
import { ficouAbaixo } from './comparacao.js';
import { ehAvulsa, estaCompleta, registrosDaRodada, ultimaAtividade } from './rodadas.js';
import { treinoDe } from './treinos.js';

const SEIS_HORAS = 6 * 3600e3;

/** Fechar também diz se a rodada ficou abaixo do normal, para perguntar o motivo. */
export function fechaRodada(caderno, rodada, treino, quando) {
  rodada.closedAt = quando;
  if (treino) rodada.name = treino.name;
  rodada.below = Boolean(treino && registrosDaRodada(caderno, rodada.id).length && ficouAbaixo(caderno, treino, rodada));
}

/** Fecha as rodadas completas, paradas ou sem treino, e tira as fechadas sem nada anotado. Diz se mudou algo. */
export function arrumaRodadas(caderno, agora) {
  let mudou = false;
  for (const rodada of caderno.sessions) {
    if (rodada.closedAt || ehAvulsa(rodada)) continue;
    const treino = treinoDe(caderno, rodada.wid), anotou = registrosDaRodada(caderno, rodada.id).length > 0;
    const parada = ultimaAtividade(caderno, rodada);
    if (treino && !(anotou && estaCompleta(caderno, treino, rodada)) && agora - parada <= SEIS_HORAS) continue;
    fechaRodada(caderno, rodada, treino, parada);
    mudou = true;
  }
  const antes = caderno.sessions.length;
  caderno.sessions = caderno.sessions.filter((rodada) => ehAvulsa(rodada) || !rodada.closedAt || registrosDaRodada(caderno, rodada.id).length);
  return mudou || antes !== caderno.sessions.length;
}

/** Registros de antes das rodadas viram uma rodada por treino e por dia. */
export function daRodadaAosAntigos(caderno, agora) {
  const conhecidas = new Set(caderno.sessions.map((rodada) => rodada.id));
  for (const registro of caderno.logs) {
    if (!registro.sid) registro.sid = `d-${registro.wid}-${registro.day}`;
    if (conhecidas.has(registro.sid)) continue;
    conhecidas.add(registro.sid);
    caderno.sessions.push({ id: registro.sid, wid: registro.wid, startedAt: registro.ts, closedAt: null });
  }
  arrumaRodadas(caderno, agora);
}

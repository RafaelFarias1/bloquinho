// A hora em que a pessoa costuma treinar, e se agora é perto dela.
import { horaDoDia } from './hora-do-dia.js';
import { rodadasFeitas } from './rodadas.js';

const UM_DIA = 24 * 60, ANTES = 60, DEPOIS = 3 * 60, ULTIMOS = 5;

/** A do meio entre os últimos cinco treinos, em minutos desde a meia-noite. É sempre a hora de um deles: com um número par, a mais tarde das duas do meio. Sem treino feito, null. */
export function horaDeCostume(caderno) {
  const ultimos = rodadasFeitas(caderno).sort((a, b) => b.startedAt - a.startedAt).slice(0, ULTIMOS);
  const horas = ultimos.map(({ startedAt }) => horaDoDia({ settings: {} }, startedAt)).sort((a, b) => a - b);
  return horas[Math.floor(horas.length / 2)] ?? null;
}

/** De uma hora antes até três horas depois, também quando isso passa da meia-noite. */
export function pertoDaHoraDoTreino(caderno, agora) {
  const costume = horaDeCostume(caderno);
  if (costume === null) return false;
  const passou = (horaDoDia(caderno, agora) - costume + UM_DIA) % UM_DIA;
  return passou <= DEPOIS || passou >= UM_DIA - ANTES;
}

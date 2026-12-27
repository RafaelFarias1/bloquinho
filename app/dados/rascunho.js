// A série em andamento, guardada a cada toque para o app abrir de volta no mesmo ponto.
// Os nomes dos campos são os guardados, por isso não mudam.
import { exercicioDe } from '../nucleo/treinos.js';
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { caderno } from './caderno.js';

const TRES_HORAS = 3 * 3600e3;

export function guardaRascunho(serie) {
  if (serie) guarda(NOMES.serie, { ...serie, ask: null, savedAt: Date.now() });
}

export const apagaRascunho = () => apaga(NOMES.serie);

/** A série de antes, se ainda vale. Velha, sem começar ou de exercício apagado, ela é jogada fora. */
export function leRascunho() {
  const guardada = leObjeto(NOMES.serie);
  const vale = guardada && Date.now() - guardada.savedAt <= TRES_HORAS && guardada.phase !== 'ready'
    && exercicioDe(caderno, guardada.wid, guardada.eid);
  if (!vale) {
    apagaRascunho();
    return null;
  }
  const serie = { ...guardada, animIdx: -1, slap: false, fresh: false };
  if (serie.phase === 'rest' && Date.now() >= serie.restEnd) serie.phase = 'work';
  return serie;
}

// A série em andamento, guardada a cada toque para o app abrir de volta no mesmo ponto. Cada conta tem a sua.
// Os nomes dos campos são os guardados, por isso não mudam.
import { exercicioDe } from '../nucleo/treinos.js';
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { caderno } from './caderno.js';

const TRES_HORAS = 3 * 3600e3;

const nomeDaVez = () => NOMES.serie(caderno.pessoa.id);

export function guardaRascunho(serie) {
  if (serie) guarda(nomeDaVez(), { ...serie, ask: null, savedAt: Date.now() });
}

export const apagaRascunho = () => apaga(nomeDaVez());

/** Lê a série guardada com esse nome. Velha ou sem começar, ela é jogada fora. */
function leSerie(nome) {
  const guardada = leObjeto(nome);
  if (guardada && Date.now() - guardada.savedAt <= TRES_HORAS && guardada.phase !== 'ready') return guardada;
  apaga(nome);
  return null;
}

const temExercicio = (serie) => Boolean(serie && exercicioDe(caderno, serie.wid, serie.eid));

/** A série da versão anterior não diz de quem é: passa para a conta que tem o exercício dela, e as outras não mexem. */
function trazDaVersaoAnterior() {
  const antiga = leSerie(NOMES.serieAntiga);
  if (!temExercicio(antiga)) return;
  apaga(NOMES.serieAntiga);
  guarda(nomeDaVez(), antiga);
}

/** A série de antes, se ainda vale. A de exercício que não está no caderno só é jogada fora depois que os treinos da conta chegaram. */
export function leRascunho(jaChegaram = false) {
  trazDaVersaoAnterior();
  const guardada = leSerie(nomeDaVez());
  if (!temExercicio(guardada)) {
    if (jaChegaram) apagaRascunho();
    return null;
  }
  const serie = { ...guardada, animIdx: -1, slap: false, fresh: false };
  if (serie.phase === 'rest' && Date.now() >= serie.restEnd) serie.phase = 'work';
  return serie;
}

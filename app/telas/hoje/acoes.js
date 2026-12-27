import { fechaRodadasParadas } from '../../dados/rodadas.js';
import { ehPrimeiroDia, treinoEmDestaque } from '../../nucleo/destaque.js';
import { desenha } from './tela.js';

export const hoje = {
  nome: 'hoje',
  kilo: true,
  desenha,
  /** A espera, o primeiro dia e cada treino em destaque entram com os seus movimentos. */
  momento: ({ caderno }) => [caderno.workouts.length > 0, ehPrimeiroDia(caderno), treinoEmDestaque(caderno)?.id].join(),
  antes() {
    fechaRodadasParadas();
    return null;
  },
};

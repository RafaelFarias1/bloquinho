import { fechaRodadasParadas } from '../../dados/rodadas.js';
import { emDeload, horaDoDeload } from '../../nucleo/deload.js';
import { ehPrimeiroDia, treinoEmDestaque } from '../../nucleo/destaque.js';
import { temFogoApagadoParaVer } from '../../nucleo/fogo.js';
import { desenha } from './tela.js';

/** O aviso do deload e o fogo que apagou aparecem sozinhos. Enquanto os treinos da conta não chegam, o app ainda não sabe se é verdade. */
function telaQueApareceSozinha({ caderno, chegada, conferindo, folha }) {
  if (chegada === 'buscando' || conferindo || folha) return null;
  const agora = Date.now();
  if (horaDoDeload(caderno, agora)) return { nome: 'deload' };
  return temFogoApagadoParaVer(caderno, agora) ? { nome: 'fogo' } : null;
}

export const hoje = {
  nome: 'hoje',
  desenha,
  /** A espera, o primeiro dia, a semana leve e cada treino em destaque entram com os seus movimentos. */
  momento: ({ caderno }) => [caderno.workouts.length > 0, ehPrimeiroDia(caderno), emDeload(caderno, Date.now()), treinoEmDestaque(caderno)?.id].join(),
  antes(estado) {
    fechaRodadasParadas();
    return telaQueApareceSozinha(estado);
  },
};

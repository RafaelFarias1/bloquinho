import { confereBarra } from '../../dados/meta-com-prazo.js';
import { fechaRodadasParadas } from '../../dados/rodadas.js';
import { emDeload, horaDoDeload } from '../../nucleo/deload.js';
import { ehPrimeiroDia, treinoEmDestaque } from '../../nucleo/destaque.js';
import { temFogoApagadoParaVer } from '../../nucleo/fogo.js';
import { faltaVerABatida, prazoAcabou } from '../../nucleo/meta-com-prazo.js';
import { desenha } from './tela.js';

/** A meta batida, o aviso do deload, o fogo que apagou e o prazo que acabou aparecem sozinhos, um de cada vez. Enquanto os treinos da conta não chegam, o app ainda não sabe se é verdade. */
function telaQueApareceSozinha({ caderno, chegada, conferindo, folha }) {
  if (chegada === 'buscando' || conferindo || folha) return null;
  confereBarra(); // a última anilha pode ter vindo de outro aparelho
  if (faltaVerABatida(caderno)) return { nome: 'meta-batida' };
  const agora = Date.now();
  if (horaDoDeload(caderno, agora)) return { nome: 'deload' };
  if (temFogoApagadoParaVer(caderno, agora)) return { nome: 'fogo' };
  return prazoAcabou(caderno, agora) ? { nome: 'meta-prazo' } : null;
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

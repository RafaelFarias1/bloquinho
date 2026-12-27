import { abreFolha, desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { anotaMotivo } from '../../dados/rodadas.js';
import { rodadaDe } from '../../nucleo/rodadas.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha as desenhaMotivo } from './tela.js';

export const motivo = {
  nome: 'motivo',
  desenha: desenhaMotivo,
  abre({ sid }) {
    const rodada = rodadaDe(estado.caderno, sid);
    return rodada && { sid, motivos: [...(rodada.reasons || [])], nota: rodada.reasonNote || '' };
  },
  vale: ({ caderno, folha }) => Boolean(rodadaDe(caderno, folha.sid)),
  aoTocar: {
    'abre-motivo'({ dataset }) { abreFolha('motivo', { sid: dataset.s }); },
    'marca-motivo'(botao) {
      const { k } = botao.dataset, { folha } = estado, marcou = !folha.motivos.includes(k);
      folha.motivos = marcou ? [...folha.motivos, k] : folha.motivos.filter((outro) => outro !== k);
      botao.setAttribute('aria-pressed', marcou);
    },
    'anota-motivo'() {
      const { sid, motivos, nota } = estado.folha, anotou = anotaMotivo(sid, motivos, nota);
      estado.folha = null;
      desenha();
      mostraAviso(anotou ? 'Motivo anotado. Bola pra frente.' : 'Sem motivo anotado.');
    },
  },
  aoEscrever: {
    'nota-do-motivo'({ value }) { if (estado.folha) estado.folha.nota = value; },
  },
};

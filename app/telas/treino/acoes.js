import { confirmaToque } from '../../casca/confirma.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { encerraTreino, fechaRodadasParadas } from '../../dados/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { desenha } from './tela.js';

export const treino = {
  nome: 'treino',
  kilo: true,
  desenha,
  antes({ caderno, tela }) {
    if (!treinoDe(caderno, tela.wid)) return { nome: 'hoje' };
    fechaRodadasParadas();
    return null;
  },
  aoTocar: {
    'abre-treino'({ dataset }) { vaiPara({ nome: 'treino', wid: dataset.w }); },
    'edita-treino'({ dataset }) { vaiPara({ nome: 'editar', wid: dataset.w }); },
    'encerra-treino'(botao) {
      if (!confirmaToque(botao, 'encerra-treino', 'Toca de novo pra encerrar')) return;
      const { wid } = estado.tela, rodada = encerraTreino(wid);
      if (rodada) vaiPara({ nome: 'fim', wid, sid: rodada.id });
    },
  },
};

import { confirmaToque } from '../../casca/confirma.js';
import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { comemoraFim } from '../../casca/fim-do-treino.js';
import { encerraTreino, fechaRodadasParadas } from '../../dados/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { desenha as desenhaTreino } from './tela.js';

export const treino = {
  nome: 'treino',
  desenha: desenhaTreino,
  antes({ caderno, tela }) {
    if (!treinoDe(caderno, tela.wid)) return { nome: 'caderno' };
    fechaRodadasParadas();
    return null;
  },
  aoTocar: {
    'abre-treino'({ dataset }) { vaiPara({ nome: 'treino', wid: dataset.w }); },
    'edita-treino'() { vaiPara({ nome: 'editar', wid: estado.tela.wid }); },
    'encerra-treino'(botao) {
      if (!confirmaToque(botao, 'encerra-treino', 'toca de novo pra encerrar')) return;
      const rodada = encerraTreino(estado.tela.wid);
      if (!rodada) return;
      comemoraFim(rodada, { quadro: 120, motivo: 900 });
      window.scrollTo(0, 0);
      desenha();
    },
  },
};

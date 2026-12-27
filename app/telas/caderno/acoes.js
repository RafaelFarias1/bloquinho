import { apagaComBorracha } from '../../casca/apaga.js';
import { depoisDeDesenhar, desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { mudaAjustes } from '../../dados/caderno.js';
import { desenhaQuadro } from '../../pecas/lapis.js';
import { desenha as desenhaCaderno } from './tela.js';

export const caderno = {
  nome: 'caderno',
  desenha: desenhaCaderno,
  /** O treino recém-criado é desenhado a lápis quando a pessoa volta para a capa. */
  aoAbrir() {
    const { treino } = estado.recente;
    estado.recente.treino = null;
    if (treino) depoisDeDesenhar(() => desenhaQuadro(document.getElementById(`wc-${treino}`), { espera: 420 }));
  },
  aoTocar: {
    entendi(botao) {
      apagaComBorracha(botao.closest('.how'), { fecha: true }, () => {
        mudaAjustes({ hideHow: true });
        desenha();
      });
    },
  },
};

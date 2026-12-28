import { estado } from '../../casca/estado.js';
import { ligaAgua } from '../../dados/cuidados.js';
import { aguaLigada } from '../../nucleo/agua.js';
import { desenha } from './tela.js';

/** É a aba Conta. */
export const cuidados = {
  nome: 'cuidados',
  desenha,
  aoTocar: {
    /** Muda só a chave, sem redesenhar a tela: é assim que ela desliza. */
    'liga-agua'(botao) {
      const ligada = !aguaLigada(estado.caderno);
      ligaAgua(ligada);
      botao.setAttribute('aria-checked', ligada);
    },
  },
};

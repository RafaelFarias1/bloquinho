import { abreAba } from '../../casca/navegacao.js';
import { aceitaDeload, adiaDeload } from '../../dados/fogo.js';
import { horaDoDeload } from '../../nucleo/deload.js';
import { desenha } from './tela.js';

export const deload = {
  nome: 'deload',
  desenha,
  /** A pessoa pode ter respondido em outro aparelho. */
  antes: ({ caderno }) => (horaDoDeload(caderno, Date.now()) ? null : { nome: 'hoje' }),
  aoTocar: {
    'aceita-deload'() {
      aceitaDeload();
      abreAba('hoje');
    },
    'adia-deload'() {
      adiaDeload();
      abreAba('hoje');
    },
  },
};

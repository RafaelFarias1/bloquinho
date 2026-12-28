import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { anotaFesta } from '../../dados/fogo.js';
import { fogoDe } from '../../nucleo/fogo.js';
import { desenha } from './tela.js';

/** A festa de quem bateu a meta. tela.semana é a semana batida. */
export const festa = {
  nome: 'festa',
  desenha,
  antes: ({ caderno }) => (fogoDe(caderno, Date.now()).semanas ? null : { nome: 'hoje' }),
  depois() {
    const { semana } = estado.tela;
    if (estado.caderno.settings.festaDoFogo !== semana) anotaFesta(semana);
  },
  /** Com a última anilha, a tela da meta abre a da meta batida no lugar. */
  aoTocar: { 'poe-na-barra'() { vaiPara({ nome: 'meta' }); } },
};

import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { abreAba, vaiPara } from '../../casca/navegacao.js';
import { andaMeta, anotaFogoApagado, desisteDoDeload } from '../../dados/fogo.js';
import { fogoDe } from '../../nucleo/fogo.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha as desenhaFogo } from './tela.js';

export const fogo = {
  nome: 'fogo',
  desenha: desenhaFogo,
  /** Aceso e apagado entram cada um com os seus movimentos. */
  momento: ({ caderno }) => String(fogoDe(caderno, Date.now()).semanas > 0),
  /** Quem já viu o fogo apagado não vê a tela aparecer sozinha de novo. */
  depois() {
    const { apagouEm } = fogoDe(estado.caderno, Date.now());
    if (apagouEm) anotaFogoApagado(apagouEm);
  },
  aoTocar: {
    'abre-fogo'() { vaiPara({ nome: 'fogo' }); },
    'anda-meta'({ dataset }) {
      andaMeta(+dataset.d);
      desenha();
    },
    'volta-ao-normal'() {
      desisteDoDeload();
      abreAba('hoje');
      mostraAviso('Pronto! Os próximos treinos têm todas as séries.');
    },
  },
};

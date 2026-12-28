import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { anotaBatidaVista, criaMeta } from '../../dados/meta-com-prazo.js';
import { desenha } from './tela.js';

/** Aparece sozinha uma vez. Sair sem escolher deixa a barra cheia na tela Hoje. */
export const metaBatida = {
  nome: 'meta-batida',
  desenha,
  antes: ({ caderno }) => (caderno.settings.metaComPrazo?.batida ? null : { nome: 'hoje' }),
  depois: anotaBatidaVista,
  aoTocar: {
    'continua-com-essa'() {
      criaMeta(estado.caderno.settings.metaComPrazo);
      vaiPara({ nome: 'meta' });
    },
  },
};

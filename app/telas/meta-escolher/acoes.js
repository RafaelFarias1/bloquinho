import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { desenha as desenhaEscolher } from './tela.js';

const DE_COMECO = { tipo: 'forte', semanas: 12, semData: false };

function marca(escolha) {
  estado.tela = { ...estado.tela, ...escolha };
  desenha();
}

/** tela tem a escolha que ainda não foi guardada: tipo, semanas e semData. mudando diz que é a meta que a pessoa já tem. */
export const metaEscolher = {
  nome: 'meta-escolher',
  desenha: desenhaEscolher,
  /** A meta que a pessoa estava mudando pode ter acabado em outro aparelho. */
  antes: ({ caderno, tela }) => (tela.mudando && caderno.settings.metaComPrazo?.id !== tela.mudando ? { nome: 'meta' } : null),
  aoTocar: {
    'escolhe-meta'() { vaiPara({ nome: 'meta-escolher', ...DE_COMECO }); },
    'troca-meta'() { vaiPara({ ...estado.tela, nome: 'meta-escolher' }); },
    'escolhe-tipo'({ dataset }) { marca({ tipo: dataset.v }); },
    'escolhe-prazo'({ dataset }) { marca({ semanas: +dataset.v, semData: false }); },
  },
};

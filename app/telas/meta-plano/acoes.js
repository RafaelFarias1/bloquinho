import { confirmaToque } from '../../casca/confirma.js';
import { estado } from '../../casca/estado.js';
import { abreAba, vaiPara } from '../../casca/navegacao.js';
import { criaMeta, encerraMeta, mudaMeta } from '../../dados/meta-com-prazo.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha } from './tela.js';

/** tela tem a mesma escolha de meta-escolher. A meta só é criada ou mudada no Fechado!. Os treinos por semana mudam na hora, como na tela do fogo. */
export const metaPlano = {
  nome: 'meta-plano',
  desenha,
  /** A meta que a pessoa estava mudando pode ter acabado em outro aparelho, ou agora, com menos treinos por semana. */
  antes({ caderno, tela }) {
    const { metaComPrazo } = caderno.settings;
    return tela.mudando && (metaComPrazo?.id !== tela.mudando || metaComPrazo.batida) ? { nome: 'meta' } : null;
  },
  aoTocar: {
    'monta-plano'() { vaiPara({ ...estado.tela, nome: 'meta-plano' }); },
    'muda-meta'() {
      const { id, tipo, semanas, semData } = estado.caderno.settings.metaComPrazo;
      vaiPara({ nome: 'meta-plano', tipo, semanas, semData, mudando: id });
    },
    'fecha-plano'() {
      if (estado.tela.mudando) mudaMeta(estado.tela);
      else criaMeta(estado.tela);
      vaiPara({ nome: 'meta' });
    },
    /** Também é o botão da tela Meta batida. */
    'encerra-meta'(botao) {
      if (!confirmaToque(botao, 'Encerrar mesmo?')) return;
      encerraMeta();
      abreAba('hoje');
      mostraAviso('Meta encerrada. Seus treinos e o fogo continuam.');
    },
  },
};

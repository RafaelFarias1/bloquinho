import { confirmaToque } from '../../casca/confirma.js';
import { abreFolha, desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { apagaRegistro } from '../../dados/rodadas.js';
import { exercicioDe } from '../../nucleo/treinos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha as desenhaRegistro } from './registro.js';
import { desenha as desenhaHistorico } from './tela.js';

export const historico = {
  nome: 'historico',
  desenha: desenhaHistorico,
  antes: ({ caderno, tela }) => (exercicioDe(caderno, tela.wid, tela.eid) ? null : { nome: 'treino', wid: tela.wid }),
  aoTocar: {
    historico({ dataset }) { vaiPara({ nome: 'historico', wid: estado.tela.wid, eid: dataset.e }); },
    'ver-todos'() {
      estado.tela = { ...estado.tela, todos: true };
      desenha();
    },
  },
};

/** Os detalhes de um treino, por cima do histórico. */
export const registro = {
  nome: 'registro',
  desenha: desenhaRegistro,
  abre: ({ lid }) => ({ lid }),
  vale: ({ caderno, folha }) => caderno.logs.some(({ id }) => id === folha.lid),
  aoTocar: {
    'abre-registro'({ dataset }) { abreFolha('registro', { lid: dataset.l }); },
    'apaga-registro'(botao) {
      const { l } = botao.dataset;
      if (!confirmaToque(botao, `apaga-registro:${l}`, 'Apagar mesmo?')) return;
      apagaRegistro(l);
      estado.folha = null;
      desenha();
      mostraAviso('Registro apagado.');
    },
  },
};

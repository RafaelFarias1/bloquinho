import { apagaComBorracha } from '../../casca/apaga.js';
import { confirmaToque } from '../../casca/confirma.js';
import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { apagaRegistro } from '../../dados/rodadas.js';
import { exercicioDe } from '../../nucleo/treinos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha as desenhaHistorico } from './tela.js';

export const historico = {
  nome: 'historico',
  desenha: desenhaHistorico,
  antes: ({ caderno, tela }) => (exercicioDe(caderno, tela.wid, tela.eid) ? null : { nome: 'treino', wid: tela.wid }),
  aoTocar: {
    historico({ dataset }) { vaiPara({ nome: 'historico', wid: estado.tela.wid, eid: dataset.e }); },
    'apaga-registro'(botao) {
      const { l } = botao.dataset, linha = document.getElementById(`log-${l}`);
      if (!confirmaToque(botao, `apaga-registro:${l}`, 'apagar?')) return;
      apagaComBorracha(linha, { partes: linha.children }, () => {
        apagaRegistro(l);
        desenha();
        mostraAviso('Registro apagado.');
      });
    },
  },
};

import { esqueceToque } from '../../casca/confirma.js';
import { depoisDeDesenhar, desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { mesDe, mudaMes } from '../../nucleo/calendario.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { menosMovimento } from '../../pecas/movimento.js';
import { desenha as desenhaCalendario } from './tela.js';

const hoje = () => chaveDoDia(Date.now());

export const calendario = {
  nome: 'calendario',
  desenha: desenhaCalendario,
  /** Cada mês entra com os seus movimentos. */
  momento: ({ tela }) => tela.mes || mesDe(hoje()),
  aoTocar: {
    calendario({ dataset }) {
      const dia = dataset.d || hoje();
      vaiPara({ nome: 'calendario', mes: mesDe(dia), dia });
    },
    'muda-mes'({ dataset }) {
      estado.tela = { nome: 'calendario', mes: mudaMes(estado.tela.mes || mesDe(hoje()), +dataset.d), dia: null };
      desenha();
    },
    'escolhe-dia'({ dataset }) {
      estado.tela = { ...estado.tela, dia: dataset.d };
      esqueceToque();
      depoisDeDesenhar(() => document.querySelector('.do-dia')?.scrollIntoView({ behavior: menosMovimento() ? 'auto' : 'smooth', block: 'nearest' }));
      desenha();
    },
  },
};

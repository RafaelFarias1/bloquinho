import { depoisDeDesenhar, desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { domingoDe, mesDe, mudaMes, somaSemanas } from '../../nucleo/calendario.js';
import { chaveDoDia, dataDaChave } from '../../nucleo/datas.js';
import { somaDias } from '../../nucleo/sono.js';
import { menosMovimento } from '../../pecas/movimento.js';
import { desenha as desenhaCalendario } from './tela.js';

const QUARTA = 3;
const hoje = () => chaveDoDia(Date.now()), estaSemana = () => domingoDe(Date.now()), semanaDoDia = (dia) => domingoDe(dataDaChave(dia));

/** Sem dizer qual, a semana e o mês são sempre os de agora, também depois da meia-noite. */
const naSemana = (semana) => ({ nome: 'calendario', semana: semana === estaSemana() ? null : semana });
const noMes = (mes, filtro) => ({ nome: 'calendario', ver: 'mes', mes: mes === mesDe(hoje()) ? null : mes, filtro });

function muda(tela) {
  estado.tela = tela;
  desenha();
}

/** A semana do dia aberto no mês ou a primeira dele. No mês de agora, sem escolha, é a de hoje. */
function abreSemana() {
  const { mes, dia } = estado.tela;
  vaiPara(naSemana(semanaDoDia(dia || (mes ? `${mes}-01` : hoje()))));
}

/** O mês de agora ou, vindo de outra semana, o mês em que cai o meio dela. */
function abreMes() {
  const { semana } = estado.tela;
  vaiPara(noMes(mesDe(semana ? somaDias(semana, QUARTA) : hoje())));
}

export const calendario = {
  nome: 'calendario',
  desenha: desenhaCalendario,
  /** Cada semana e cada mês entram com os seus movimentos. */
  momento: ({ tela }) => (tela.ver === 'mes' ? tela.mes || mesDe(hoje()) : tela.semana || estaSemana()),
  aoTocar: {
    /** Uma bolinha da tela Hoje abre a semana com aquele dia aberto. "Ver a semana" não abre nenhum. */
    calendario({ dataset: { d: dia } }) { vaiPara(dia ? { ...naSemana(semanaDoDia(dia)), dia } : { nome: 'calendario' }); },
    'muda-semana'({ dataset }) { muda(naSemana(somaSemanas(estado.tela.semana || estaSemana(), +dataset.d))); },
    'muda-mes'({ dataset }) { muda(noMes(mudaMes(estado.tela.mes || mesDe(hoje()), +dataset.d), estado.tela.filtro)); },
    'abre-semana': abreSemana,
    'abre-mes'() { if (estado.tela.ver !== 'mes') abreMes(); },
    'filtra-mes'({ dataset }) { muda({ ...estado.tela, filtro: dataset.v }); },
    'escolhe-dia'({ dataset }) {
      depoisDeDesenhar(() => document.querySelector('.do-dia')?.scrollIntoView({ behavior: menosMovimento() ? 'auto' : 'smooth', block: 'nearest' }));
      muda({ ...estado.tela, dia: dataset.d });
    },
  },
};

import { abreFolha, desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { andaMetaDaAgua, bebeCopos, devolveCopo } from '../../dados/cuidados.js';
import { aguaDoDia, aguaLigada, ontemDe } from '../../nucleo/agua.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { menosMovimento } from '../../pecas/movimento.js';
import { desenha as desenhaAgua, desenhaMeta } from './tela.js';

const SOBE = { duration: 800, easing: 'cubic-bezier(.3,1.25,.5,1)' };
/** Onde a água estava no último desenho, e em qual dia: { dia, parte }. */
let nivelDeAntes = null;

const diaDaTela = () => estado.tela.dia || chaveDoDia(Date.now());

/** Desenhada de novo, a água já está no lugar certo. Isto a faz sair de onde estava. */
function moveAgua() {
  const dia = diaDaTela(), { parte } = aguaDoDia(estado.caderno, dia), antes = nivelDeAntes;
  nivelDeAntes = { dia, parte };
  if (antes?.dia !== dia || antes.parte === parte || menosMovimento()) return;
  const nivel = document.getElementById('nivel'), agora = getComputedStyle(nivel).transform;
  nivel.style.setProperty('--parte', antes.parte);
  const deOnde = getComputedStyle(nivel).transform;
  nivel.style.setProperty('--parte', parte);
  nivel.animate([{ transform: deOnde }, { transform: agora }], SOBE);
}

/** Se o dia virou com a água de ontem aberta, o copo não vai para o dia errado: a tela passa para a de hoje. */
const anota = (muda) => ({ dataset }) => {
  if (!estado.tela.dia || estado.tela.dia === ontemDe(Date.now())) muda(diaDaTela(), +dataset.n);
  desenha();
};

/** tela.dia é o dia de ontem, para ver e corrigir. Sem ele, a tela é a de hoje, também depois da meia-noite. */
export const agua = {
  nome: 'agua',
  desenha: desenhaAgua,
  momento: ({ tela }) => tela.dia || 'hoje',
  /** A água pode ter sido desligada em outro aparelho. */
  antes({ caderno, tela }) {
    if (!aguaLigada(caderno)) return { nome: 'hoje' };
    return tela.dia && tela.dia !== ontemDe(Date.now()) ? { nome: 'agua' } : null;
  },
  depois: moveAgua,
  aoTocar: {
    'abre-agua'() { vaiPara({ nome: 'agua' }); },
    'agua-de-ontem'() { vaiPara({ nome: 'agua', dia: ontemDe(Date.now()) }); },
    bebeu: anota(bebeCopos),
    'tira-copo': anota(devolveCopo),
  },
};

export const metaDaAgua = {
  nome: 'meta-da-agua',
  desenha: desenhaMeta,
  abre: () => ({}),
  vale: ({ tela }) => tela.nome === 'agua' && !tela.dia,
  aoTocar: {
    'abre-meta-da-agua'() { abreFolha('meta-da-agua'); },
    /** Também é o contador do plano da meta. */
    'anda-meta-da-agua'({ dataset }) {
      andaMetaDaAgua(+dataset.d);
      desenha();
    },
  },
};

// O cartão de um treino na capa.
import { diaEMes } from '../nucleo/datas.js';
import { comparaRodada } from '../nucleo/comparacao.js';
import { rodadaMostrada, rodadasDoTreino } from '../nucleo/rodadas.js';
import { tecnicaDe } from '../nucleo/tecnicas.js';
import { etiqueta } from './etiqueta.js';
import { html } from './html.js';
import { torto } from './sorteio.js';

function quandoFoi(andando, feita) {
  if (andando) return html`<span class="hl" style="--c:var(--stamp)">em andamento</span>`;
  return feita ? `último: ${diaEMes(feita.startedAt)}` : 'ainda não feito';
}

/** lugar é a posição do treino na lista, começando do 0. */
export function cartaoDoTreino(caderno, treino, lugar = 0) {
  const mostrada = rodadaMostrada(caderno, treino.id), andando = Boolean(mostrada && !mostrada.closedAt);
  const feita = rodadasDoTreino(caderno, treino.id).at(-1);
  const comparacao = feita && !andando ? comparaRodada(caderno, treino, feita) : null;
  const tecnicas = [...new Set(treino.exercises.map((exercicio) => tecnicaDe(exercicio).nome))].join(' + ');
  const exercicios = treino.exercises.map(({ name }) => html`<span>${name || 'Exercício sem nome'}</span>`);
  return html`<button class="card hand wcard" id="wc-${treino.id}" data-a="abre-treino" data-w="${treino.id}" style="${torto(treino.id)}">
    <span class="wcard-head"><span class="wcard-no">nº ${lugar + 1}</span><span class="t-card">${treino.name || 'Treino sem nome'}</span>${treino.example ? html`<span class="chip chip--example">exemplo</span>` : ''}</span>
    <span class="wcard-list">${exercicios.length ? exercicios : html`<span class="t-muted">sem exercícios ainda</span>`}</span>
    <span class="wcard-meta"><span>${tecnicas || 'vazio'} · ${quandoFoi(andando, feita)}</span>${comparacao?.parte != null ? etiqueta(comparacao.parte) : ''}</span>
  </button>`;
}

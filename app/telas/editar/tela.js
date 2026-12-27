// Montar o treino: o nome e os exercícios.
import { LIMITES, TECNICAS, tecnicaDe } from '../../nucleo/tecnicas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { CANETA } from '../../pecas/campo.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { torto } from '../../pecas/sorteio.js';

function campoDeNumero(exercicio, campo, titulo) {
  const id = `n-${campo}-${exercicio.id}`, [menor, maior] = LIMITES[campo];
  return html`<label class="num" for="${id}"><span>${titulo}</span><input id="${id}" type="number" inputmode="numeric" min="${menor}" max="${maior}" data-in="numero-do-exercicio" data-e="${exercicio.id}" data-k="${campo}" value="${exercicio[campo]}"></label>`;
}

function escolhaDaFaixa(exercicio) {
  const temFaixa = exercicio.goal > 0;
  const opcao = (titulo, ligada, valor) => html`<button role="radio" aria-checked="${ligada}" class="tp${ligada ? ' on' : ''}" data-a="faixa" data-e="${exercicio.id}" data-v="${valor}">${titulo}</button>`;
  return html`<div class="tech-pick range-pick" role="radiogroup" aria-label="Repetições de ${exercicio.name || 'exercício'}">
        ${opcao('reps fixas', !temFaixa, 0)}
        ${opcao('faixa de reps', temFaixa, 1)}
      </div>`;
}

/** Os números que cada técnica pede, na ordem da tela. */
function numeros(exercicio) {
  const campo = (nome, titulo) => campoDeNumero(exercicio, nome, titulo), descanso = campo('rest', 'descanso (s)');
  switch (tecnicaDe(exercicio).mode) {
    case 'time': return campo('goal', 'meta (min)');
    case 'sets': {
      const reps = exercicio.goal > 0 ? [campo('goal', 'reps, de'), campo('reps', 'até')] : campo('reps', 'reps');
      return [escolhaDaFaixa(exercicio), campo('blocks', 'séries'), reps, descanso];
    }
    case 'fixed': return [campo('blocks', 'blocos'), campo('reps', 'reps/bloco'), descanso];
    default: return [campo('blocks', 'blocos'), campo('goal', 'meta'), descanso];
  }
}

const tecnicas = (exercicio) => Object.entries(TECNICAS).map(([chave, { nome }]) => {
  const daVez = chave === exercicio.tech;
  return html`<button role="radio" aria-checked="${daVez}" class="tp${daVez ? ' on' : ''}" data-a="tecnica" data-e="${exercicio.id}" data-t="${chave}">${nome}</button>`;
});

const cartao = (exercicio, i) => html`<div class="card card--flat hand ed" id="ed-${exercicio.id}" style="${torto(exercicio.id, 0.4)}">
      <div class="ed-row"><span class="ed-n">${i + 1}.</span><div class="field-wrap"><input id="exn-${exercicio.id}" class="field" data-in="nome-do-exercicio" data-e="${exercicio.id}" value="${exercicio.name}" placeholder="Nome do exercício" autocomplete="off" aria-label="Nome do exercício ${i + 1}">${CANETA}</div></div>
      <div class="tech-pick" role="radiogroup" aria-label="Como vai ser">${tecnicas(exercicio)}</div>
      <div class="params">${numeros(exercicio)}</div>
      <div class="ed-actions">${i > 0 ? html`<button class="link" data-a="sobe-exercicio" data-e="${exercicio.id}">subir</button>` : html`<span></span>`}<button class="link link--danger" data-a="apaga-exercicio" data-e="${exercicio.id}">apagar</button></div>
    </div>`;

export function desenha({ caderno, tela }) {
  const treino = treinoDe(caderno, tela.wid);
  return html`<nav class="crumbs"><button class="link link--back" data-a="edicao-pronta">${ICONE.voltar}pronto</button><span class="t-note">editando</span></nav>
  <label class="t-label" for="wname">Nome do treino</label>
  <div class="field-wrap" id="fw-wname"><input id="wname" class="field field--display" data-in="nome-do-treino" value="${treino.name}" placeholder="Treino A, Peito e costas…" autocomplete="off">${CANETA}</div>
  <h2 class="t-section"><span class="under">Exercícios</span></h2>
  <div class="edlist">${treino.exercises.map(cartao)}</div>
  <button class="btn btn--ghost btn--wide ed-add" data-a="novo-exercicio">+ exercício</button>
  <div class="ed-foot"><button class="btn btn--wide" data-a="edicao-pronta">Pronto</button><button class="link link--danger" data-a="apaga-treino">apagar este treino</button></div>`;
}

// Fazendo um exercício: antes de começar, na série, no descanso e na conferência.
import { numero } from '../../nucleo/numeros.js';
import { configuracao, tecnicaDe } from '../../nucleo/tecnicas.js';
import { exercicioDe, treinoDe } from '../../nucleo/treinos.js';
import { folhaDeBaixo } from '../../pecas/folha-de-baixo.js';
import { html } from '../../pecas/html.js';
import { ICONE, iconeDoSom } from '../../pecas/icones.js';
import { conferencia, conferenciaDoTempo } from './conferencia.js';
import { cronometro, descanso, naSerie, pronta } from './fases.js';
import { quadrinhos } from './quadrinhos.js';

function fase(serie, dados) {
  const cardio = dados.cfg.mode === 'time';
  if (serie.phase === 'ready') return pronta(dados);
  if (serie.phase === 'work') return cardio ? cronometro(dados) : naSerie(dados);
  if (serie.phase === 'rest') return descanso(dados);
  return cardio ? conferenciaDoTempo(dados) : conferencia(dados);
}

export function desenha({ caderno, serie, agora }) {
  const exercicio = exercicioDe(caderno, serie.wid, serie.eid), treino = treinoDe(caderno, serie.wid), cfg = configuracao(exercicio);
  const cardio = cfg.mode === 'time', temSom = Boolean(caderno.settings.sound || caderno.settings.voice);
  const mostraCarga = !cardio && serie.phase !== 'ready' && serie.load != null;
  return html`<section class="run">
    <header class="run-top">
      <button class="link link--back" data-a="sai-da-serie">${ICONE.voltar}sair</button>
      <span class="chip">${tecnicaDe(exercicio).nome}</span>
      <button class="btn-round" data-a="som" aria-label="${temSom ? 'Desligar som e voz' : 'Ligar som e voz'}" aria-pressed="${temSom}">${iconeDoSom(temSom)}</button>
    </header>
    <p class="runhead runhead--run">${treino.name || 'Treino'}, exercício ${treino.exercises.indexOf(exercicio) + 1} de ${treino.exercises.length}</p>
    <h1 class="t-card run-name">${exercicio.name || 'Exercício'}${mostraCarga ? html` <small>· ${numero(serie.load)} kg</small>` : ''}</h1>
    ${serie.phase !== 'done' && !cardio ? quadrinhos(cfg, serie, agora) : ''}
    <div class="stage">${fase(serie, { caderno, serie, exercicio, cfg, agora })}</div>
  </section>`;
}

/** Falhou antes da hora: quantas reps saíram? */
export function folhaDaFalha({ caderno, serie }) {
  const cfg = configuracao(exercicioDe(caderno, serie.wid, serie.eid));
  const opcoes = Array.from({ length: cfg.reps }, (_, reps) => html`<button class="btn-round btn-round--pick" data-a="falhei-com" data-v="${reps}">${reps}</button>`);
  return folhaDeBaixo({
    titulo: 'askT', fecha: 'nao-falhei', conteudo: html`<h2 id="askT">Quantas reps saíram no bloco ${serie.reps.length + 1}?</h2>
      <div class="picks">${opcoes}</div>
      <button class="link" data-a="nao-falhei">voltar, ainda não falhei</button>`,
  });
}

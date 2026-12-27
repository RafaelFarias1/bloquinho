// O caderno: a capa, a semana, os treinos e a cola das técnicas.
import { semanaDe } from '../../nucleo/calendario.js';
import { DIAS_DA_SEMANA, chaveDoDia, porExtenso } from '../../nucleo/datas.js';
import { plural } from '../../nucleo/palavras.js';
import { diasTreinados } from '../../nucleo/rodadas.js';
import { TECNICAS } from '../../nucleo/tecnicas.js';
import { rodape } from '../../pecas/abas.js';
import { carimbo } from '../../pecas/carimbo.js';
import { cartaoDoTreino } from '../../pecas/cartao-treino.js';
import { html } from '../../pecas/html.js';

const comoFunciona = html`<section class="card card--flat how" aria-label="Como funciona">
    <ol class="how-list">
      <li>Monta o treino: séries normais, técnicas (Muscle Round, Cluster, Rest-pause) ou cardio.</li>
      <li>Na hora, toca no post-it a cada série. O app conta o descanso.</li>
      <li>No fim, ele diz se sobe a carga, quanto você progrediu e marca o dia no calendário.</li>
    </ol>
    <button class="link how-ok" data-a="entendi">entendi</button>
  </section>`;

const mesCurto = (dia) => dia.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');

function deQuandoAQuando(primeiro, ultimo) {
  const comeco = primeiro.getMonth() === ultimo.getMonth() ? primeiro.getDate() : `${primeiro.getDate()} de ${mesCurto(primeiro)}`;
  return `${comeco} a ${ultimo.getDate()} de ${mesCurto(ultimo)}`;
}

/** A semana na capa: um quadradinho por dia, com carimbo quando treinou. */
function semana(caderno, agora) {
  const treinados = diasTreinados(caderno), dias = semanaDe(agora), hoje = chaveDoDia(agora);
  const quantos = dias.filter((dia) => treinados.has(chaveDoDia(dia))).length;
  const quadradinhos = dias.map((dia, i) => {
    const chave = chaveDoDia(dia), treinou = treinados.has(chave);
    return html`<button class="wd${treinou ? ' is-on' : ''}${chave === hoje ? ' is-today' : ''}" data-a="calendario" data-d="${chave}" aria-label="${porExtenso(dia)}${treinou ? ', treinou' : ''}">
      <span class="wd-k" aria-hidden="true">${DIAS_DA_SEMANA[i]}</span><span class="wd-box">${treinou ? carimbo(dia, `${chave}:wk`, agora) : html`<span class="wd-n" aria-hidden="true">${dia.getDate()}</span>`}</span>
    </button>`;
  });
  return html`<section class="week" aria-label="Esta semana">
    <div class="week-head"><h2 class="t-section">Esta semana</h2><span class="guide">${deQuandoAQuando(dias[0], dias[6])}</span><button class="link" data-a="calendario">ver calendário</button></div>
    <div class="week-days">${quadradinhos}</div>
    <p class="t-note">${quantos ? `${plural(quantos, 'dia', 'dias')} de treino nesta semana.` : 'Nenhum treino nesta semana ainda. Bora?'}</p>
  </section>`;
}

const colaDasTecnicas = () => html`<details class="cola">
    <summary class="t-section"><span class="under">Cola das técnicas</span></summary>
    <div class="cola-grid">${Object.values(TECNICAS).map((tecnica) => html`<div><h3><span class="hl" style="--c:var(${tecnica.cor})">${tecnica.nome}</span></h3><p>${tecnica.regra(tecnica)}</p></div>`)}</div>
  </details>`;

export function desenha({ caderno, agora }) {
  const { pessoa, workouts, logs, settings } = caderno;
  return html`<header class="cover-band">
    <img class="logo" src="/logo.svg" alt="" width="56" height="56">
    <div class="cover-title"><h1 class="t-hero">Bloquinho</h1><p class="cover-sub">caderno de treino</p></div>
    <p class="cover-label"><span>Nome</span><b>${pessoa.email.split('@')[0]}</b></p>
  </header>
  ${!settings.hideHow && logs.length < 3 ? comoFunciona : ''}
  ${semana(caderno, agora)}
  <h2 class="t-section"><span class="under">Meus treinos</span></h2>
  <div class="cards">${workouts.length ? workouts.map((treino, i) => cartaoDoTreino(caderno, treino, i)) : html`<p class="t-muted">Nenhum treino ainda. Cria o primeiro aqui embaixo.</p>`}</div>
  <button class="btn btn--ghost btn--wide add-w" data-a="novo-treino">+ novo treino</button>
  ${colaDasTecnicas()}
  ${rodape('caderno')}`;
}

// O cartão de uma rodada ou de outra atividade no dia escolhido.
import { comparaRodada } from '../../nucleo/comparacao.js';
import { hora, idadeDaTinta } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { plural } from '../../nucleo/palavras.js';
import { resumoDoRegistro } from '../../nucleo/progresso.js';
import { ehAvulsa, exerciciosFeitos, registrosDaRodada, ultimosPorExercicio } from '../../nucleo/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { etiqueta } from '../../pecas/etiqueta.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { linhaDoMotivo } from '../../pecas/motivo.js';
import { risquinhos } from '../../pecas/risquinhos.js';
import { torto } from '../../pecas/sorteio.js';

const jeito = (rodada, agora) => `${torto(rodada.id, 0.4)};--age:${idadeDaTinta(rodada.startedAt, agora)}`;

function fichaDoJiu(rodada, { kimono, rolas, golpes = [] }) {
  const carimbados = golpes.map((golpe) => html`<span class="hl" style="--c:var(--ok);${torto(rodada.id + golpe, 0.3)}">${golpe}</span>`);
  return html`<p class="bjj-kimono">${kimono === false ? 'sem kimono' : 'de kimono'}</p>
    <div class="bjj-row"><span class="t-label">Rolas</span><span class="bjj-tally">${rolas ? risquinhos(rolas, 0, rodada.startedAt % 97) : html`<span class="t-muted">nenhum</span>`}</span>${rolas ? html`<b>${rolas}</b>` : ''}</div>
    ${golpes.length ? html`<div class="bjj-row bjj-row--top"><span class="t-label">Encaixei</span><span class="bjj-golpes">${carimbados}</span></div>` : ''}`;
}

function notaDaAtividade(nota, ehJiu) {
  if (!nota) return '';
  return ehJiu ? html`<div class="bjj-learn"><span class="t-label">O que aprendi</span><p>${nota}</p></div>` : html`<p>${nota}</p>`;
}

function atividade(rodada, agora) {
  const ficha = rodada.details?.tipo === 'bjj' ? rodada.details : null;
  return html`<article class="card card--flat hand sess aged${ficha ? ' sess--bjj' : ''}" style="${jeito(rodada, agora)}">
    <div class="sess-head"><h3>${rodada.name || 'Atividade'}</h3><span class="delta delta--sm" style="--c:var(--free)">${rodada.minutes ? `${numero(rodada.minutes)} min` : 'feito'}</span></div>
    ${ficha ? fichaDoJiu(rodada, ficha) : ''}
    ${notaDaAtividade(rodada.note, Boolean(ficha))}
    <div class="sess-foot"><span class="t-note">${ficha ? 'diário de jiu-jitsu' : 'outra atividade'}</span><button class="link link--danger" data-a="apaga-atividade" data-s="${rodada.id}">apagar</button></div>
  </article>`;
}

function doTreino(caderno, rodada, agora) {
  const treino = treinoDe(caderno, rodada.wid), comparacao = treino ? comparaRodada(caderno, treino, rodada) : null;
  const feitos = exerciciosFeitos(caderno, rodada.id);
  const quantos = treino ? `${feitos} de ${treino.exercises.length} exercícios` : plural(feitos, 'exercício', 'exercícios');
  const registros = ultimosPorExercicio(registrosDaRodada(caderno, rodada.id));
  return html`<article class="card card--flat hand sess aged" style="${jeito(rodada, agora)}">
    <div class="sess-head"><h3>${treino?.name || rodada.name || 'Treino'}</h3>${comparacao?.parte != null ? etiqueta(comparacao.parte, ' delta--sm') : ''}</div>
    <p class="t-note">às ${hora(rodada.startedAt)} · ${quantos}${rodada.closedAt ? '' : ' · em andamento'}</p>
    <ul class="sess-list">${registros.map((registro) => html`<li><b>${registro.name || 'Exercício'}</b> <span>${resumoDoRegistro(registro, true)}</span></li>`)}</ul>
    ${rodada.below ? linhaDoMotivo(rodada) : ''}
    ${treino ? html`<div class="sess-foot"><span></span><button class="link link--fwd" data-a="abre-treino" data-w="${treino.id}">abrir o treino${ICONE.adiante}</button></div>` : ''}
  </article>`;
}

export const cartaoDaRodada = (caderno, rodada, agora) => (ehAvulsa(rodada) ? atividade(rodada, agora) : doTreino(caderno, rodada, agora));

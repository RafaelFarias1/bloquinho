// A conferência no fim do exercício: as reps, a carga e o veredito.
import { diaEMes } from '../../nucleo/datas.js';
import { numero, numeroNoCampo } from '../../nucleo/numeros.js';
import { avalia } from '../../nucleo/progressao.js';
import { diferenca, textoDaCarga } from '../../nucleo/progresso.js';
import { cargaDaSerie } from '../../nucleo/registro.js';
import { minimoDeReps, unidadeDe } from '../../nucleo/tecnicas.js';
import { ultimoRegistro } from '../../nucleo/treinos.js';
import { explicaVeredito } from '../../nucleo/veredito.js';
import { contador } from '../../pecas/contador.js';
import { etiqueta } from '../../pecas/etiqueta.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { risquinhos } from '../../pecas/risquinhos.js';
import { contadorDeReps } from './fases.js';

const primeiraVez = html`<p class="stamp-cmp t-note">Primeira vez nesse exercício. No próximo treino eu mostro quanto você progrediu.</p>`;

const mudou = (anterior, parte, oque, detalhe) => html`<p class="stamp-cmp"><span class="t-label">vs. ${diaEMes(anterior.ts)}</span>${etiqueta(parte)} de ${oque} <span class="t-muted">(${detalhe})</span></p>`;

const cabeca = (serie, texto, total) => html`<div class="done-head"><span class="hl${serie.fresh ? ' hl--swipe' : ''}" style="--c:var(--up)">${texto}</span><span class="total">${total}</span></div>`;

const carimboDoVeredito = (serie, veredito, { titulo, texto }, comparacao) => html`<div class="card card--b stamp${serie.fresh ? ' is-new' : ''}" style="--c:var(--${veredito.verdict})"><h3>${titulo}</h3><p>${texto}</p>${comparacao}</div>`;

const botoes = (descarta) => html`<div class="done-actions">
      <button class="btn btn--go btn--wide btn--xl" data-a="anota-exercicio">Anotar no caderno</button>
      <button class="link link--danger" data-a="descarta">${descarta}</button>
    </div>`;

function comparacaoDeVolume(anterior, agora) {
  if (!anterior || anterior.tech === 'time') return primeiraVez;
  const de = textoDaCarga(anterior), para = textoDaCarga(agora);
  const carga = de !== para ? `, ${de ?? '—'} → ${para ?? '—'} kg` : '';
  return mudou(anterior, diferenca(agora, anterior).parte, 'volume', `${numero(anterior.total)} → ${agora.total} reps${carga}`);
}

/** Até a falha e no último bloco do Muscle Round, o app não sabe quantas reps saíram: pergunta. */
const temQuePerguntar = (cfg, reps, i) => i === reps.length - 1 && (cfg.mode === 'count' || (cfg.lastMax && i === cfg.blocks - 1));

function linha(cfg, serie, i) {
  const reps = serie.reps[i], unidade = unidadeDe(cfg), ehUltima = i === serie.reps.length - 1;
  const falhou = cfg.mode !== 'count' && reps < minimoDeReps(cfg);
  const meio = cfg.mode === 'sets'
    ? html`<span class="rt"><input id="kg-${i}" class="kg-in" inputmode="decimal" autocomplete="off" data-in="carga-da-serie" data-i="${i}" value="${numeroNoCampo(serie.loads[i])}" placeholder="0" aria-label="carga da ${i + 1}ª série"><span class="kg-u">kg</span></span>`
    : html`<span class="rt">${risquinhos(reps, 0, i + 1)}</span>`;
  return html`<div class="rrow${falhou ? ' fail' : ''}${temQuePerguntar(cfg, serie.reps, i) ? ' ask' : ''}">
      <span class="rn">${unidade.letra}${i + 1}</span>
      ${meio}
      ${contadorDeReps(serie, i)}
      ${ehUltima && i > 0 ? html`<button class="xbtn" data-a="tira-bloco" aria-label="apagar ${unidade.um} ${i + 1}">${ICONE.xis}</button>` : html`<span></span>`}
    </div>`;
}

export function conferencia({ caderno, serie, exercicio, cfg }) {
  const porSerie = cfg.mode === 'sets', { reps } = serie, load = cargaDaSerie(cfg, serie), veredito = avalia(cfg, reps, load);
  const agora = { tech: exercicio.tech, load, loads: porSerie ? serie.loads : null, reps, total: veredito.total };
  const comparacao = comparacaoDeVolume(ultimoRegistro(caderno, exercicio.id), agora);
  const falhouAntes = cfg.mode === 'fixed' && veredito.failBlock != null && veredito.failBlock <= reps.length;
  return html`${cabeca(serie, unidadeDe(cfg).fim, `${veredito.total} reps`)}
    <div>
      <span class="t-label">${porSerie ? 'Confere reps e carga de cada série' : 'Confere as reps de cada bloco'}</span>
      <div class="rrows">${reps.map((_, i) => linha(cfg, serie, i))}</div>
      ${reps.length < cfg.blocks && !falhouAntes ? html`<button class="link addb" data-a="poe-bloco">+ esqueci de marcar ${porSerie ? 'uma série' : 'um bloco'}</button>` : ''}
    </div>
    ${carimboDoVeredito(serie, veredito, explicaVeredito(cfg, veredito, reps), comparacao)}
    ${botoes(`descartar ${porSerie ? 'este exercício' : 'esta série'}`)}`;
}

function comparacaoDeTempo(anterior, total, km) {
  if (anterior?.tech !== 'time') return primeiraVez;
  const distancia = anterior.km != null || km != null ? `, ${numero(anterior.km)} → ${numero(km)} km` : '';
  return mudou(anterior, diferenca({ tech: 'time', total }, anterior).parte, 'tempo', `${numero(anterior.total)} → ${numero(total)} min${distancia}`);
}

export function conferenciaDoTempo({ caderno, serie, exercicio, cfg }) {
  const veredito = avalia(cfg, [], null, serie.minutes), comparacao = comparacaoDeTempo(ultimoRegistro(caderno, exercicio.id), veredito.total, serie.km);
  return html`${cabeca(serie, 'Fim!', `${numero(veredito.total)} min`)}
    <div class="time-adj">
      <div class="num"><span>tempo (min)</span>${contador({ acao: 'muda-minuto', valor: numero(serie.minutes), menos: 'menos um minuto', mais: 'mais um minuto' })}</div>
      <label class="num" for="kmIn"><span>distância (km)</span><input id="kmIn" inputmode="decimal" autocomplete="off" data-in="distancia" value="${numeroNoCampo(serie.km)}" placeholder="—"></label>
    </div>
    ${carimboDoVeredito(serie, veredito, explicaVeredito(cfg, veredito, [], serie.km), comparacao)}
    ${botoes('descartar')}`;
}

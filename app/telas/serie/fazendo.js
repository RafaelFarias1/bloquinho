// Fazendo a série, ou o cardio com o relógio andando.
import { relogio } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { minimoDeReps, textoDasReps, unidadeDe } from '../../nucleo/tecnicas.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { TREINA } from '../../pecas/kilo/treina.js';
import { anel } from './anel.js';

const nome = (exercicio) => html`<h1 class="exercicio-da-vez entra">${exercicio.name || 'Exercício'}</h1>`;

const grande = (texto) => html`<b${String(texto).length > 2 ? html` class="numero-longo"` : ''}>${texto}</b>`;

/** Uma bolinha por série. A feita ganha o visto, ou as reps se faltou. */
function bolinhas(cfg, { reps }) {
  const uma = (_, i) => {
    if (i >= reps.length) return html`<span class="${i === reps.length ? 'is-da-vez' : ''}">${i + 1}</span>`;
    return html`<span class="is-feita">${cfg.mode !== 'count' && reps[i] < minimoDeReps(cfg) ? reps[i] : ICONE.feito}</span>`;
  };
  return html`<div class="bolinhas" aria-hidden="true">${Array.from({ length: cfg.blocks }, uma)}</div>`;
}

export function naSerie({ serie, exercicio, cfg }) {
  const i = serie.reps.length, noMaximo = cfg.mode === 'count' || (cfg.lastMax && i === cfg.blocks - 1);
  return html`${nome(exercicio)}${TREINA}
    <div class="numeros entra">
      <button class="cartao numero" data-a="abre-carga" aria-label="${serie.load ? `${numero(serie.load)} kg` : 'Sem carga'}. Mudar">${grande(serie.load ? numero(serie.load) : '0')}<span>kg</span></button>
      <div class="cartao numero">${grande(noMaximo ? 'máx' : textoDasReps(cfg).replace(' a ', '–'))}<span>reps</span></div>
    </div>
    <div class="qual-serie entra"><span>${maiuscula(unidadeDe(cfg).um)} ${i + 1} de ${cfg.blocks}</span>${bolinhas(cfg, serie)}</div>
    <div class="empurra pilha entra">
      ${botaoGrande('terminou', 'Terminei!', { classe: ' botao--serie' })}
      <div class="lado-a-lado">${noMaximo ? '' : botaoLiso('falhei', 'Falhei antes')}${botaoLiso('so-anotar', 'Só anotar')}</div>
    </div>`;
}

export function cronometro({ serie, exercicio, cfg, agora }) {
  const ms = agora - serie.phaseAt;
  return html`${nome(exercicio)}
    ${anel({ parte: Math.min(1, ms / (cfg.goal * 60000)), tempo: relogio(ms), nome: 'tempo' })}
    <p class="pergunta entra">${serie.goalHit ? 'Meta batida!' : `A meta é ${cfg.goal} min.`}</p>
    <div class="empurra entra">${botaoGrande('terminou-tempo', 'Terminei!', { classe: ' botao--serie' })}</div>`;
}

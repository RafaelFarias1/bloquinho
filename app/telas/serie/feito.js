// Exercício feito: o peso da próxima vez e as reps de hoje, para conferir e anotar.
import { numero, numeroNoCampo } from '../../nucleo/numeros.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { planoDeHoje } from '../../nucleo/plano.js';
import { avalia } from '../../nucleo/progressao.js';
import { cargaDaSerie } from '../../nucleo/registro.js';
import { unidadeDe } from '../../nucleo/tecnicas.js';
import { explicaVeredito } from '../../nucleo/veredito.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { EMBALA } from '../../pecas/kilo/embala.js';
import { JOIA } from '../../pecas/kilo/joia.js';
import { maisMenos } from '../../pecas/mais-menos.js';
import { repsDaSerie } from './reps.js';

/** Até a falha e no último bloco do Muscle Round, o app não sabe quantas reps saíram: pergunta. */
const temQuePerguntar = (cfg, { reps }) => cfg.mode === 'count' || (cfg.lastMax && reps.length === cfg.blocks);

const anotar = (ehUltimo) => html`<div class="empurra entra">${botaoGrande('anota-exercicio', ehUltimo ? 'Anotar e ver o resultado' : 'Anotar e ir pro próximo', { classe: ' botao--anotar' })}</div>`;

/** Sobe: o peso de hoje, a seta e o novo. Nos outros casos, o peso da próxima vez e o porquê. Depois do treino leve, é o que já era sugerido. */
function pesoDaProxima({ caderno, exercicio, cfg }, load, { verdict, next: calculado }, texto) {
  const next = cfg.leve ? planoDeHoje(caderno, exercicio).carga : calculado;
  const nome = html`<h2>${exercicio.name || 'Exercício'}, na próxima</h2>`;
  if (!load || next == null) return html`<div class="cartao na-proxima entra">${nome}<p>${texto}</p></div>`;
  if (verdict === 'up') return html`<div class="cartao na-proxima entra">${nome}<p class="sobe"><span>${numero(load)}</span>${ICONE.seta}<b class="conquista">${numero(next)}</b><small>kg</small></p></div>`;
  return html`<div class="cartao na-proxima entra">${nome}<p class="sobe"><b>${numero(next)}</b><small>kg</small></p><p>${texto}</p></div>`;
}

function repsDeHoje(cfg, serie) {
  const { um } = unidadeDe(cfg), cargas = new Set(serie.loads || []);
  const uma = (reps, i) => html`<button data-a="corrige-serie" data-i="${i}" aria-label="${maiuscula(um)} ${i + 1}: ${reps} reps. Corrigir">${reps}${cargas.size > 1 ? html`<small>${numero(serie.loads[i])} kg</small>` : ''}</button>`;
  return html`<h2 class="reps-de-hoje entra">Suas reps de hoje</h2><div class="opcoes opcoes--feitas entra">${serie.reps.map(uma)}</div>
    <p class="dica entra">Errei alguma? Toca nela e corrige.</p>`;
}

export function exercicioFeito(dados) {
  const { serie, cfg, ehUltimo } = dados, load = cargaDaSerie(cfg, serie), veredito = avalia(cfg, serie.reps, load);
  const { titulo, texto } = explicaVeredito(cfg, veredito, serie.reps), { um } = unidadeDe(cfg);
  const falhouAntes = cfg.mode === 'fixed' && veredito.failBlock != null && veredito.failBlock <= serie.reps.length;
  return html`${balao(titulo)}${veredito.verdict === 'down' ? EMBALA : JOIA}
    ${temQuePerguntar(cfg, serie) ? html`<p class="pergunta entra">Quantas reps saíram no último bloco?</p>${repsDaSerie(serie, serie.reps.length - 1)}` : ''}
    ${pesoDaProxima(dados, load, veredito, texto)}
    ${repsDeHoje(cfg, serie)}
    ${serie.reps.length < cfg.blocks && !falhouAntes ? botaoLiso('poe-bloco', `Faltou marcar ${cfg.mode === 'sets' ? 'uma' : 'um'} ${um}`, { classe: ' entra' }) : ''}
    ${anotar(ehUltimo)}`;
}

export function cardioFeito({ serie, cfg, ehUltimo }) {
  const veredito = avalia(cfg, [], null, serie.minutes), { titulo, texto } = explicaVeredito(cfg, veredito, [], serie.km);
  return html`${balao(titulo)}${JOIA}
    <p class="pergunta entra">Quantos minutos?</p>
    <div class="entra">${maisMenos({ acao: 'muda-minuto', valor: numero(serie.minutes), menos: 'Tirar um minuto', mais: 'Pôr um minuto' })}</div>
    <label class="cartao linha distancia entra"><span>Distância</span><input data-in="distancia" inputmode="decimal" autocomplete="off" value="${numeroNoCampo(serie.km)}" placeholder="0"><span>km</span></label>
    <p class="dica entra">${texto}</p>
    ${anotar(ehUltimo)}`;
}

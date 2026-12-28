// De kimono, ginga e troca a guarda: jiu-jitsu.
import { html } from '../html.js';
import { ASA, CORPO, PERNAS, membro, moldura, olho, piscando, traco } from './corpo.js';

const KIMONO = html`<clipPath id="corpo"><path d="${CORPO}"/></clipPath><g clip-path="url(#corpo)"><path class="k-kimono" d="M30 172L104 172L120 196L136 172L210 172V240H30z"/><path class="k-dobra" d="M104 172L138 226"/><path class="k-dobra" d="M136 172L120 196"/><rect class="k-faixa" x="30" y="204" width="180" height="13"/></g>
  <path class="k-ponta" d="M120 211l-12 24"/><path class="k-ponta" d="M120 211l12 24"/>`;
const ROSTO = html`${piscando(html`${olho(98, 138)}${olho(142, 138)}`)}${traco('M106 160h28')}${traco('M86 120l20 6', 5)}${traco('M154 120l-20 6', 5)}`;
const MANGAS = { e: 'M54 170Q26 172 24 140', d: 'M186 170Q214 172 216 140' };
const braco = (lado, x) => html`<g class="k-guarda k-guarda--${lado}"><path class="k-manga" d="${MANGAS[lado]}"/><circle class="k-punho" cx="${x}" cy="128" r="12"/></g>`;

/** Fica por trás do corpo e das mangas, e só aparece em cima de um cartão: as cores estão em kilo.css. */
const contornoDaManga = (lado) => html`<g class="k-guarda k-guarda--${lado}"><path class="k-contorno k-contorno--manga" d="${MANGAS[lado]}"/></g>`;
const CONTORNO = html`<clipPath id="da-gola-para-baixo"><rect x="30" y="172" width="180" height="68"/></clipPath><path class="k-contorno" clip-path="url(#da-gola-para-baixo)" d="${CORPO}"/>${contornoDaManga('e')}${contornoDaManga('d')}`;

const ginga = (entra) => moldura('ginga', html`<g class="k-corpo">${PERNAS}${ASA}${CONTORNO}<path class="k-pele" d="${CORPO}"/>
  <circle class="k-bochecha" cx="76" cy="160" r="11"/><circle class="k-bochecha" cx="164" cy="160" r="11"/>${KIMONO}${ROSTO}
  ${braco('e', 24)}${braco('d', 216)}</g>`, { entra });

export const GINGA = ginga('cai');
export const GINGA_ESPIANDO = ginga('espia');
export const GINGA_NO_LUGAR = ginga('fica');

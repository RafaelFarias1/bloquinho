// Bebe um copo de canudo: a manhã, antes do primeiro copo.
import { html } from '../html.js';
import { BRACO_PARADO, PERNAS, TRONCO, membro, moldura, olho, piscando } from './corpo.js';

const VIDRO = 'M160 176h48l-6 54q-1 6 -7 6h-22q-6 0 -7 -6z';
const COPO = html`<clipPath id="copo"><path d="${VIDRO}"/></clipPath><path class="k-luz k-vidro" d="${VIDRO}"/>
  <g clip-path="url(#copo)"><g class="k-gole"><path class="k-gota" d="M150 192q8 -5 16 0t16 0t16 0t16 0V300H150z"/></g></g><path class="k-canudo" d="M186 222L178 158L134 176"/><path class="k-beirada" d="${VIDRO}"/>`;

export const BEBE = moldura('bebe', html`<g class="k-corpo">${PERNAS}${TRONCO}${piscando(html`${olho(100, 152)}${olho(144, 152)}`)}<circle class="k-tinta" cx="131" cy="177" r="6"/>
  ${BRACO_PARADO}${COPO}${membro('M190 168Q222 178 208 206')}<circle class="k-punho" cx="206" cy="208" r="10"/></g>`);

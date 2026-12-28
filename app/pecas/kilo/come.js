// Morde a maçã e mastiga: a tela da comida.
import { html } from '../html.js';
import { BRACO_PARADO, PERNAS, TRONCO, membro, moldura, olho, piscando } from './corpo.js';

const MACA = html`<circle class="k-maca" cx="142" cy="214" r="18"/><circle class="k-maca" cx="154" cy="214" r="18"/><path class="k-cabo-da-maca" d="M148 198q0 -8 6 -12"/><path class="k-folha-da-maca" d="M152 192q8 -12 18 -6q-6 10 -18 6z"/>`;

export const COME = moldura('come', html`<g class="k-corpo">${PERNAS}${TRONCO}${piscando(html`${olho(98)}${olho(142)}`)}<g class="k-mastiga"><ellipse class="k-tinta" cx="120" cy="177" rx="14" ry="11"/></g>
  ${BRACO_PARADO}<g class="k-morde">${MACA}<g class="k-pedaco"><circle class="k-pele" cx="132" cy="206" r="10"/></g>${membro('M186 176Q184 208 164 220')}</g></g>`);
